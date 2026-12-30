// Effets visuels des pouvoirs (Louis, 30/11 : « améliorer grandement » laser, Bobine Tesla et toile d'araignée).
// Purement visuel : la logique reste dans physics.js / bugs.js. Tout est additif et léger (quelques maillages par effet).
import * as THREE from 'three';
import { scene } from './scene.js';
import { suivreRelief } from './cuve2.js';
import { EFFETS_GROUPES, Lot, segment } from './effetsGroupes.js'; // 30/12 : toiles et éclairs en quelques envois

// ---------------------------------------------------------------- Textures dessinées une fois (canvas)
function texture(dessin, n = 256) {
  const c = document.createElement('canvas'); c.width = c.height = n;
  dessin(c.getContext('2d'), n);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const enNavigateur = typeof document !== 'undefined';
// Toile d'araignée : rayons + spirale (blanche : la couleur du matériau la teinte)
const texToile = enNavigateur ? texture((g, n) => {
  const c = n / 2, R = n * 0.48, rayons = 14;
  g.lineCap = 'round';
  // 2 passes : un contour sombre (lisible sur le bois clair), puis le fil (blanc : teinté par la couleur du camp)
  for (const [coul, ep, flou] of [['rgba(0,0,0,.55)', 2.2, 0], ['#fff', 1, 4]]) {
  g.strokeStyle = coul; g.shadowColor = coul; g.shadowBlur = flou;
  g.lineWidth = 3.4 * ep;
  for (let i = 0; i < rayons; i++) { const a = (i / rayons) * Math.PI * 2 + 0.1 * Math.sin(i * 7); g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a) * R, c + Math.sin(a) * R); g.stroke(); }
  g.lineWidth = 2.6 * ep;
  for (let k = 1; k <= 8; k++) { // spirale : des arcs légèrement affaissés entre les rayons
    const rr = (R * k) / 8.4; g.beginPath();
    for (let i = 0; i <= rayons; i++) {
      const a = (i / rayons) * Math.PI * 2, am = ((i + 0.5) / rayons) * Math.PI * 2, rm = rr * 0.9;
      if (i === 0) g.moveTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr);
      else g.quadraticCurveTo(c + Math.cos(am - Math.PI / rayons) * rm, c + Math.sin(am - Math.PI / rayons) * rm, c + Math.cos(a) * rr, c + Math.sin(a) * rr);
    }
    g.stroke();
  }
  }
}, 512) : null;
// Halo lumineux (dégradé radial) : éclairs, impacts
const texHalo = enNavigateur ? texture((g, n) => {
  const d = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(0.25, 'rgba(255,255,255,.55)'); d.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = d; g.fillRect(0, 0, n, n);
}, 128) : null;
// Faisceau : dégradé transversal (cœur brillant, bords qui s'éteignent)
const texFaisceau = enNavigateur ? texture((g, n) => {
  const d = g.createLinearGradient(0, 0, 0, n);
  d.addColorStop(0, 'rgba(255,255,255,0)'); d.addColorStop(0.42, 'rgba(255,255,255,.5)'); d.addColorStop(0.5, 'rgba(255,255,255,1)');
  d.addColorStop(0.58, 'rgba(255,255,255,.5)'); d.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = d; g.fillRect(0, 0, n, n);
}, 64) : null;

// Laser (25/12, Louis : « je crois que le laser ne fonctionne plus ») : la lumière seule s'effaçait sur un sol clair.
// Il est maintenant peint : bord sombre, corps rouge, fil clair au centre ; la lueur vient par-dessus.
const LASER_AVANT = !!globalThis.__LASER_AVANT;
const texLaser = enNavigateur ? texture((g, n) => {
  const d = g.createLinearGradient(0, 0, 0, n);
  for (const [p, c] of [[0, 'rgba(60,0,8,0)'], [0.2, 'rgba(60,0,8,.75)'], [0.29, 'rgba(90,0,12,.9)'], [0.33, 'rgba(255,10,36,1)'], [0.45, 'rgba(255,24,48,1)'], [0.5, 'rgba(255,196,196,1)']]) { d.addColorStop(p, c); d.addColorStop(1 - p, c); }
  g.fillStyle = d; g.fillRect(0, 0, n, n);
}, 64) : null;
const add = (couleur, map, opacity = 1) => suivreRelief(new THREE.MeshBasicMaterial({ userData: { o: opacity }, color: couleur, map, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, forceSinglePass: !globalThis.__DOUBLE_PASSE_AVANT }));
const peint = (couleur, map, opacity = 1) => { const m = add(couleur, map, opacity); m.blending = THREE.NormalBlending; m.toneMapped = false; return m; };
const planSol = new THREE.PlaneGeometry(1, 1, 6, 6).rotateX(-Math.PI / 2); // plan horizontal 1 × 1, centré ; découpé pour épouser la Cuve
const planLong = new THREE.PlaneGeometry(1, 1, 32, 1).rotateX(-Math.PI / 2);

// ---------------------------------------------------------------- Toile d'araignée
// MES toiles en bleu ciel (elles ne me gênent pas), celles de l'ADVERSAIRE en rouge (piège !), celles des araignées en gris.
export const COULEUR_TOILE = { moi: 0x5fd4ff, adverse: 0xff4458, araignee: 0xd8d8d8 };
export const couleurToile = camp => (!camp ? COULEUR_TOILE.araignee : camp === 'joueur' ? COULEUR_TOILE.moi : COULEUR_TOILE.adverse);
const lotToiles = EFFETS_GROUPES && new Lot(planSol, { map: texToile, side: THREE.DoubleSide }, { ordre: 5, relief: true, tri: true });
export function creerToileMesh(camp) {
  const m = new THREE.Mesh(planSol, suivreRelief(new THREE.MeshBasicMaterial({ color: couleurToile(camp), map: texToile, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide })));
  m.userData.relief = true;
  m.rotation.y = Math.random() * Math.PI * 2;
  m.scale.setScalar(0.001); // (3/12) sinon elle apparaît une image à l'échelle 1 = 1 m de large, avant sa 1re animation
  m.renderOrder = 5; // dessinée APRÈS les taches et ombres du sol (sinon elles la coupaient : vidéo de Louis, 1/12)
  scene.add(m); if (lotToiles) lotToiles.suivre(m); return m;
}
const backOut = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2; // « pop » qui dépasse un peu puis se pose
// Animation d'une toile posée : déploiement (0,3 s), léger frémissement, et CAPTURE quand une toupie ennemie passe dessus
// (la toile se referme sur la toupie : elle rétrécit vers elle en blanchissant, puis disparaît).
export function animerToile(w, dt) {
  w.age = (w.age || 0) + dt;
  const base = 2 * w.r;
  if (w.prise) {
    w.pt = (w.pt || 0) + dt;
    const k = Math.min(1, w.pt / 0.45), ease = k * k;
    w.m.position.x = w.x + (w.prise.x - w.x) * ease; w.m.position.z = w.z + (w.prise.z - w.z) * ease;
    w.m.scale.setScalar(base * (1 + 0.25 * Math.sin(k * Math.PI) - 0.75 * ease));
    w.m.rotation.y += dt * 8;
    w.m.material.color.setHex(couleurToile(w.camp)).lerp(new THREE.Color(0xffffff), Math.sin(k * Math.PI));
    w.m.material.opacity = 0.95 * (1 - k * k);
    return k >= 1; // fini
  }
  const k = Math.min(1, w.age / 0.3);
  w.m.scale.setScalar(base * Math.max(0.01, backOut(k)) * (1 + 0.015 * Math.sin(w.age * 9)));
  return false;
}

// Jet de toile : une boule de soie file en cloche de la toupie vers le point visé, reliée par un fil ; à l'arrivée, la toile s'ouvre
const jets = [];
const geoBoule = new THREE.SphereGeometry(1, 10, 8), geoFil = new THREE.BoxGeometry(1, 0.0012, 0.0012);
export function jetToile(de, x, z, camp, duree, arrivee) {
  const c = couleurToile(camp);
  const boule = new THREE.Mesh(geoBoule, add(c, null, 0.9)); boule.scale.setScalar(0.004);
  const halo = new THREE.Mesh(planSol, add(c, texHalo, 0.9)); halo.scale.setScalar(0.04);
  const fil = new THREE.Mesh(geoFil, suivreRelief(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false })));
  for (const o of [boule, halo, fil]) { o.renderOrder = 6; o.userData.relief = true; }
  scene.add(boule, halo, fil);
  jets.push({ de: { x: de.x, z: de.z }, x, z, t: 0, duree, arrivee, boule, halo, fil });
}
function majJets(dt) {
  for (let i = jets.length - 1; i >= 0; i--) {
    const j = jets[i]; j.t += dt;
    const k = Math.min(1, j.t / j.duree), px = j.de.x + (j.x - j.de.x) * k, pz = j.de.z + (j.z - j.de.z) * k, py = 0.01 + 0.035 * Math.sin(k * Math.PI); // cloche basse : la boule reste près de sa trajectoire au sol
    j.boule.position.set(px, py, pz); j.halo.position.set(px, 0.003, pz); j.halo.material.opacity = 0.3 + 0.5 * (1 - py / 0.045);
    const dx = px - j.de.x, dy = py - 0.02, dz = pz - j.de.z, L = Math.hypot(dx, dy, dz) || 1e-4; // le fil part de la toupie
    j.fil.position.set((px + j.de.x) / 2, (py + 0.02) / 2, (pz + j.de.z) / 2); j.fil.scale.set(L, 1, 1);
    j.fil.rotation.set(0, -Math.atan2(dz, dx), Math.atan2(dy, Math.hypot(dx, dz)), 'YZX');
    j.fil.material.opacity = 0.8 * (1 - k * 0.6);
    if (k >= 1) {
      for (const m of [j.boule, j.halo, j.fil]) { m.material.dispose(); m.removeFromParent(); }
      jets.splice(i, 1); j.arrivee();
    }
  }
}

// ---------------------------------------------------------------- Laser : un faisceau (halo + cœur) qui se TEND de son point de départ
// au mur, pulse, et ÉCLATE en flash quand quelque chose le traverse.
const LARGE = LASER_AVANT ? { halo: 0.022, coeur: 0.006, o: 0.75 } : { halo: 0.05, coeur: 0.02, o: 0.45 }; // m
export function creerLaser(a, b) {
  const g = new THREE.Group(), L = Math.hypot(b.x - a.x, b.z - a.z) || 0.001;
  const halo = new THREE.Mesh(planLong, add(LASER_AVANT ? 0xff2848 : 0xff1030, texFaisceau, LARGE.o)); halo.scale.set(1, 1, LARGE.halo);
  const coeur = new THREE.Mesh(planLong, LASER_AVANT ? add(0xfff0f4, texFaisceau, 1) : peint(0xffffff, texLaser, 1)); coeur.scale.set(1, 1, LARGE.coeur);
  halo.position.x = coeur.position.x = 0.5; // le faisceau part du point a (pour l'animation de « tension »)
  g.add(halo, coeur);
  const bout = new THREE.Mesh(planSol, add(0xff5a70, texHalo, 1)); bout.scale.setScalar(0.03); g.add(bout); // point d'émission qui file vers le mur
  g.position.set(a.x, 0.005, a.z); g.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
  g.userData = { L, t: 0, halo, coeur, bout, relief: true };
  g.traverse(o => { o.renderOrder = 6; });
  g.scale.set(0.001, 1, 1);
  scene.add(g); return g;
}
export function pulserLaser(g, opacite, dt) {
  const u = g.userData; u.t += dt;
  const k = Math.min(1, u.t / 0.14); g.scale.x = Math.max(0.001, u.L * k); // se tend en 0,14 s
  u.bout.position.x = 1; u.bout.scale.set(0.03 / Math.max(0.001, g.scale.x), 1, 0.03); u.bout.material.opacity = k < 1 ? 1 : 0.5 * opacite;
  const p = 0.8 + 0.2 * Math.sin(u.t * 28);
  u.halo.material.opacity = LARGE.o * opacite * p; u.coeur.material.opacity = opacite;
  u.halo.scale.z = LARGE.halo * (0.9 + 0.2 * Math.sin(u.t * 17));
}
const morts = []; // faisceaux qui éclatent (flash) ou s'éteignent
export function casserLaser(g, eclate = true) { g.userData.mort = 0; g.userData.eclate = eclate; morts.push(g); }
function majMorts(dt) {
  for (let i = morts.length - 1; i >= 0; i--) {
    const g = morts[i], u = g.userData; u.mort += dt;
    const k = Math.min(1, u.mort / (u.eclate ? 0.22 : 0.12));
    if (u.eclate) { u.halo.scale.z = LARGE.halo + 0.05 * k; u.coeur.scale.z = LARGE.coeur + 0.02 * k; }
    u.halo.material.opacity = 0.9 * (1 - k); u.coeur.material.opacity = 1 - k; u.bout.material.opacity = 0;
    if (k >= 1) { g.traverse(o => o.material?.dispose()); g.removeFromParent(); morts.splice(i, 1); }
  }
}

// ---------------------------------------------------------------- Éclair (Bobine Tesla) : vrai zigzag (déplacement du point
// milieu), 1 à 2 ramifications, cœur blanc + halo bleu, qui SCINTILLE (se redessine 3 fois) ; lueurs au départ et à l'impact.
function zigzag(a, b, ampl, prof, pts) {
  if (prof === 0) { pts.push(b); return; }
  const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, L = Math.hypot(b.x - a.x, b.z - a.z), nx = -(b.z - a.z) / (L || 1), nz = (b.x - a.x) / (L || 1);
  const d = (Math.random() - 0.5) * ampl * L, m = { x: mx + nx * d, z: mz + nz * d };
  zigzag(a, m, ampl * 0.9, prof - 1, pts); zigzag(m, b, ampl * 0.9, prof - 1, pts);
}
const geoSeg = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0.5, 0, 0);
// Éclairs regroupés : liseré peint, puis lumière avec dégradé, puis cœurs, puis lueurs des deux bouts
const planEclair = o => ({ side: THREE.DoubleSide, blending: THREE.AdditiveBlending, ...o });
const lotsEclair = EFFETS_GROUPES && { peint: new Lot(geoSeg, planEclair({ map: texFaisceau, blending: THREE.NormalBlending, toneMapped: false }), { ordre: 6, relief: true }),
  halo: new Lot(geoSeg, planEclair({ map: texFaisceau }), { ordre: 6.001, relief: true }), coeur: new Lot(geoSeg, planEclair({}), { ordre: 6.002, relief: true }), lueur: new Lot(planSol, planEclair({ map: texHalo }), { ordre: 6.003, relief: true }) };
function ligneBrisee(g, pts, largeur, couleur, map, opacity, matiere = add) {
  if (lotsEclair) {
    const l = g.userData.lots[matiere === peint ? 'peint' : map ? 'halo' : 'coeur'];
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], L = Math.hypot(b.x - a.x, b.z - a.z); l.push(segment(a.x, 0.02, a.z, -Math.atan2(b.z - a.z, b.x - a.x), L + largeur * 0.3, largeur, couleur, opacity)); }
    return;
  }
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], L = Math.hypot(b.x - a.x, b.z - a.z);
    const s = new THREE.Mesh(geoSeg, matiere(couleur, map, opacity));
    s.renderOrder = 6; s.position.set(a.x, 0.02, a.z); s.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); s.scale.set(L + largeur * 0.3, 1, largeur);
    g.add(s);
  }
}
const eclairs = [], DUREE_ECLAIR = 0.55;
function dessiner(e) {
  if (lotsEclair) e.g.userData.lots = { peint: [], halo: [], coeur: [], lueur: [] };
  e.g.traverse(o => { if (o !== e.g) o.material?.dispose(); }); e.g.clear();
  const pts = [e.a]; zigzag(e.a, e.b, 0.35, 4, pts);
  // 6/12 : plus épais (lisible sur un écran de téléphone, aussi chez l'invité d'un duel) — halo 2,6 cm, cœur 6 mm
  if (!LASER_AVANT) ligneBrisee(e.g, pts, 0.028, 0x1040d0, texFaisceau, 0.8, peint); // 25/12 : liseré bleu peint, pour rester lisible sur les bureaux clairs
  ligneBrisee(e.g, pts, 0.026, 0x3fa0ff, texFaisceau, LASER_AVANT ? 0.9 : 0.7); // halo
  ligneBrisee(e.g, pts, 0.006, 0xf4fbff, null, 1); // cœur
  for (let r = 0; r < 1 + (Math.random() < 0.6); r++) { // ramifications
    const p = pts[2 + Math.floor(Math.random() * (pts.length - 4))], a = Math.random() * Math.PI * 2, l = 0.02 + Math.random() * 0.03;
    const q = [p]; zigzag(p, { x: p.x + Math.cos(a) * l, z: p.z + Math.sin(a) * l }, 0.5, 2, q);
    ligneBrisee(e.g, q, 0.012, 0x3fa0ff, texFaisceau, 0.6); ligneBrisee(e.g, q, 0.0035, 0xdff2ff, null, 0.8);
  }
  if (lotsEclair) for (const [p, t] of [[e.a, 0.05], [e.b, 0.11]]) e.g.userData.lots.lueur.push(segment(p.x, 0.021, p.z, 0, t, t, 0x7cc4ff, 1));
  else for (const [p, t] of [[e.a, 0.05], [e.b, 0.11]]) { const h = new THREE.Mesh(planSol, add(0x7cc4ff, texHalo, 1)); h.position.set(p.x, 0.021, p.z); h.scale.setScalar(t); h.renderOrder = 6; e.g.add(h); }
}
if (lotsEclair) for (const nom in lotsEclair) lotsEclair[nom].sources.push(lot => { for (const e of eclairs) for (const s of e.g.userData.lots[nom]) lot.poser(s.m, s.c, s.o * (e.g.userData.op ?? 1)); });
export function eclairFx(a, b) {
  const e = { a: { x: a.x, z: a.z }, b: { x: b.x, z: b.z }, t: 0, n: 0, g: new THREE.Group() };
  e.g.renderOrder = 6; e.g.userData.relief = true; scene.add(e.g); dessiner(e); eclairs.push(e);
}
function majEclairs(dt) {
  for (let i = eclairs.length - 1; i >= 0; i--) {
    const e = eclairs[i]; e.t += dt;
    if (e.t > 0.09 * (e.n + 1) && e.n < 4) { e.n++; dessiner(e); } // scintillement
    const o = Math.max(0, 1 - (e.t / DUREE_ECLAIR) ** 2) * (0.75 + 0.25 * Math.random()); // reste vif plus longtemps (0,55 s au lieu de 0,32)
    e.g.userData.op = o;
    e.g.traverse(m => { if (m.material) m.material.opacity = (m.material.userData.o ?? 1) * o; });
    if (e.t > DUREE_ECLAIR) { e.g.traverse(m => m.material?.dispose()); e.g.removeFromParent(); eclairs.splice(i, 1); }
  }
}

export function majPouvoirsFx(dt) { majJets(dt); majMorts(dt); majEclairs(dt); }
export function viderPouvoirsFx() {
  for (const j of jets) for (const m of [j.boule, j.halo, j.fil]) { m.material.dispose(); m.removeFromParent(); }
  jets.length = 0;
  for (const g of morts) { g.traverse(o => o.material?.dispose()); g.removeFromParent(); } morts.length = 0;
  for (const e of eclairs) { e.g.traverse(o => o.material?.dispose()); e.g.removeFromParent(); } eclairs.length = 0;
}
