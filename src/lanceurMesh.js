// Le lanceur en 3D, inspiré de celui de Toupie contre Cafards (jeu 1) : un boîtier rond
// à emblème en spirale, une roue dentée (= l'ENGRENAGE choisi) qui entraîne le pignon central monté sur le pied,
// et un manche rond à voyants entouré d'un ressort (= le RESSORT choisi). Chaque pièce est un groupe à part, pour la vue éclatée de l'atelier.
// Repère : le boîtier (là où part la toupie) est vers −z, la poignée vers +z.
import * as THREE from 'three';
import { habillerSkin } from './skins.js';
import { mesSkins } from './topMesh.js';
import { modeleDetaille, matPiece, assembleur, tourneMm, heliceMm } from './topMesh.js';
import { PIECE } from './data/pieces.js';
import { ROUES_24, monterHelicoidal, monterPlanetaire, monterBois, ressortLamelles, ressortAir } from './lanceur24.js'; // 28/12 : engrenages et ressorts nouveaux

const HY = 0.05; // hauteur du boîtier
const LZ = -0.03; // axe du boîtier (d'où part la toupie)
const NZ0 = LZ + 0.03, NZ1 = 0.075; // le manche

const M = (color, metal = 0.35, rough = 0.4, extra = {}) => new THREE.MeshStandardMaterial({ color, metalness: metal, roughness: rough, ...extra });
const lueur = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });

// Le dessus du boîtier : une spirale de toupie et une couronne de crans (dessinée une fois)
let faceTex = null;
function textureFace() {
  if (faceTex) return faceTex;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d'), C = 128;
  const rg = g.createRadialGradient(C - 30, C - 30, 10, C, C, 130);
  rg.addColorStop(0, '#ff9a4a'); rg.addColorStop(0.7, '#d35400'); rg.addColorStop(1, '#7a2f00');
  g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
  g.lineWidth = 14; g.strokeStyle = '#5a2300'; g.beginPath(); g.arc(C, C, 112, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#ffd36b';
  for (let i = 0; i < 24; i++) { g.save(); g.translate(C, C); g.rotate((i / 24) * Math.PI * 2); g.fillRect(-3, -119, 6, 12); g.restore(); }
  g.fillStyle = '#5a2300'; g.beginPath(); g.arc(C, C, 82, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#d35400'; g.beginPath(); g.arc(C, C, 76, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#ffd36b'; g.lineWidth = 9; g.lineCap = 'round';
  for (let arm = 0; arm < 3; arm++) {
    g.beginPath();
    for (let k = 0; k <= 40; k++) { const a = arm * (Math.PI * 2 / 3) + k * 0.09, r = 10 + k * 1.6; const x = C + Math.cos(a) * r, y = C + Math.sin(a) * r; k ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
  }
  g.fillStyle = '#ffd36b'; g.beginPath(); g.arc(C, C, 12, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 4; i++) { // 4 vis
    const a = Math.PI / 4 + i * Math.PI / 2, x = C + Math.cos(a) * 96, y = C + Math.sin(a) * 96;
    g.fillStyle = '#e8e8e8'; g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#555'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y); g.stroke();
  }
  faceTex = new THREE.CanvasTexture(c);
  faceTex.colorSpace = THREE.SRGBColorSpace;
  return faceTex;
}

const ajouter = (parent, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };

// ---------------------------------------------------------------- Engrenages (vraies roues dentées, extrudées)
// Chaque engrenage a un rayon primitif et un pas de denture : le pignon central du pied a le même pas, donc ils engrènent.
const ROUES = {
  fin: { r: 0.036, pas: 0.0045 }, grand: { r: 0.047, pas: 0.0085 }, turbo: { r: 0.04, pas: 0.0065 },
  double: { r: 0.034, pas: 0.006 }, standard: { r: 0.038, pas: 0.006 },
  // 6/12 : pièces à silhouette propre. Rouillé : même diamètre que le standard (même rapport), dents grossières et ébréchées ;
  // horloger : petit diamètre (moins de tours de pignon : Élan −) et dents très fines et nombreuses (Précision +)
  'engrenage-rouille': { r: 0.038, pas: 0.0078, abime: true, trous: 4 }, 'engrenage-horloger': { r: 0.033, pas: 0.0031, ajours: 5, fins: true },
  // 26/12 : rayons EXACTS pour leur nombre de dents (40 et 38 dents au pas de 6 mm). Briquet : même diamètre que le standard ; conique : un peu plus petit (Rotation −)
  briquet: { r: 40 * 0.006 / (Math.PI * 2), pas: 0.006 }, conique: { r: 38 * 0.006 / (Math.PI * 2), pas: 0.006 },
};
const PIECES_AVANT_27_12 = !!globalThis.__PIECES_AVANT_27_12; // 27/12 : l'ancien engrenage conique (dents droites)
if (!PIECES_AVANT_27_12) Object.assign(ROUES.conique, { helice: 0.42, cone: 0.22, ajours: 4, larges: true, ep: 0.0045 }); // dents en hélice (24°) sur une jante conique ; le pignon a l'hélice et le cône opposés : ils restent en prise sur toute la hauteur
Object.assign(ROUES, ROUES_24);
const geoRoue = (r, pas, ep, { trou = 0.003, ajours = 0, abime = false, trous = 0, fins = false, helice = 0, cone = 0, larges = false } = {}) => {
  const n = Math.max(8, Math.round((Math.PI * 2 * r) / pas)), sh = new THREE.Shape();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, d = (Math.PI * 2) / n, h = pas * 0.36 * (abime && (i * 7919) % 9 < 2 ? 0.25 : 1); // dents ébréchées (rouille)
    const pts = [[a - d * 0.5, r - h], [a - d * 0.22, r - h], [a - d * 0.12, r + h], [a + d * 0.12, r + h], [a + d * 0.22, r - h]];
    for (const [ang, rr] of pts) (i || ang !== pts[0][0] ? sh.lineTo : sh.moveTo).call(sh, Math.cos(ang) * rr, Math.sin(ang) * rr);
  }
  sh.closePath();
  const t = new THREE.Path(); t.absarc(0, 0, trou, 0, Math.PI * 2, true); sh.holes.push(t);
  for (let i = 0; i < ajours; i++) { // ajours entre les rayons, pour l'allure mécanique
    const e = larges ? 0.055 : fins ? 0.09 : 0.22, a0 = (i / ajours) * Math.PI * 2 + e, a1 = ((i + 1) / ajours) * Math.PI * 2 - e, r0 = r * (fins ? 0.3 : 0.36), r1 = r * (fins ? 0.84 : larges ? 0.8 : 0.74);
    const aj = new THREE.Path(); aj.absarc(0, 0, r1, a0, a1, false); aj.absarc(0, 0, r0, a1, a0, true); aj.closePath(); sh.holes.push(aj);
  }
  for (let i = 0; i < trous; i++) { const a = (i / trous) * Math.PI * 2 + 0.4, t = new THREE.Path(); t.absarc(Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56, r * 0.17, 0, Math.PI * 2, true); sh.holes.push(t); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: ep, steps: helice ? 6 : 1, bevelEnabled: true, bevelThickness: ep * 0.18, bevelSize: Math.min(0.0005, pas * 0.11), bevelSegments: 2, curveSegments: 10 });
  g.translate(0, 0, -ep / 2); g.rotateX(-Math.PI / 2);
  if (helice || cone) { // seule la jante est inclinée : bras et moyeu restent droits
    const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), l = Math.hypot(x, z); if (l < r - pas * 0.5) continue; const a = Math.atan2(z, x) + (y * Math.tan(helice)) / r, l2 = l - y * cone; q.setXYZ(i, Math.cos(a) * l2, y, Math.sin(a) * l2); }
    g.computeVertexNormals();
  }
  return { g, n };
};
export function roueDentee(r, pas, mat, { ep = 0.0035, ajours = 0, moyeu = 0x2b2f36, abime, trous, fins, helice, cone, larges } = {}) {
  const grp = new THREE.Group(), { g, n } = geoRoue(r, pas, ep, { ajours, abime, trous, fins, helice, cone, larges, trou: Math.min(0.004, r * 0.3) });
  if (mat.map) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 12, uv.getY(i) * 12); } // texture à l'échelle de la roue
  ajouter(grp, g, mat);
  ajouter(grp, new THREE.CylinderGeometry(Math.min(0.007, r * 0.42), Math.min(0.007, r * 0.42), ep * 1.6, 24), M(moyeu, 0.6, 0.35));
  grp.userData = { roue: true, dents: n };
  return grp;
}
// Roue conique : le profil denté diminue vers le sommet du cône (en 0,0,0) ; axe Y, r = rayon primitif au gros bout, d = distance du sommet (tan δ = r / d), en mm ; trou = rayon du passage de l'axe
function roueConique(n, r, d, larg, trou = 0) {
  const pos = [], uv = [], idx = [], L = Math.hypot(r, d), sd = r / L, cd = d / L, h = (Math.PI * r / n) * 0.7, k1 = 1 - larg / L, pts = [];
  for (let i = 0; i < n; i++) for (const [f, s] of [[-0.5, -1], [-0.24, -1], [-0.12, 1], [0.12, 1], [0.24, -1]]) { const a = ((i + f) / n) * Math.PI * 2; pts.push([(r + s * h * cd) * Math.cos(a), d - s * h * sd, (r + s * h * cd) * Math.sin(a)]); }
  const m = pts.length, sommet = (x, y, z) => { pos.push(x, y, z); uv.push(x / 24, z / 24); return pos.length / 3 - 1; };
  const k = (q, e) => q.map(v => v * e), bout = (e, sens) => { // un bout : disque plat au rayon du creux des dents, puis une face par dent
    const tri = (...q) => { const [a, b, c] = q.map(v => sommet(...v)); idx.push(a, ...(sens ? [b, c] : [c, b])); }, o = k([0, d + h * sd, 0], e);
    for (let i = 0; i < m; i += 5) { const [r0, r1, t0, t1, r2] = pts.slice(i, i + 5).map(q => k(q, e)), s = k(pts[(i + 5) % m], e); for (const [a, b] of [[r0, r1], [r1, r2], [r2, s]]) { if (!trou) { tri(a, b, o); continue; } const [p, q] = [a, b].map(v => { const l = trou / Math.hypot(v[0], v[2]); return [v[0] * l, v[1], v[2] * l]; }); tri(a, b, q); tri(a, q, p); } tri(r1, t0, t1); tri(r1, t1, r2); } };
  for (let i = 0; i < m; i++) { const A = pts[i], B = pts[(i + 1) % m], a = sommet(...A), b = sommet(...B), c = sommet(...k(A, k1)), e = sommet(...k(B, k1)); idx.push(a, b, c, b, e, c); } // flancs
  bout(1, false); bout(k1, true);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}
const cylMm = (rh, rb, h, s = 20) => new THREE.CylinderGeometry(rh, rb, h, s);
// Briquet : sous la roue dentée et boulonnée à elle, une couronne striée ; une pierre à feu, poussée par son ressort dans un étui porté par l'axe, frotte dessus (Feu +)
function monterBriquet(g, principale) {
  const T = Math.PI * 2, fer = M(0x59616b, 0.9, 0.42), or = M(0xd4a83a, 0.95, 0.28), noir = M(0x23272e, 0.7, 0.4), feu = new THREE.MeshBasicMaterial({ color: 0xffa52e });
  const sh = new THREE.Shape(); for (let i = 0; i < 180; i++) { const a = (i / 180) * T, r = i % 2 ? 30 : 28.7; (i ? sh.lineTo : sh.moveTo).call(sh, Math.cos(a) * r, Math.sin(a) * r); } sh.closePath();
  const trou = new THREE.Path(); trou.absarc(0, 0, 23, 0, T, true); sh.holes.push(trou);
  const A = assembleur(principale); A.poser(new THREE.ExtrudeGeometry(sh, { depth: 4.6, bevelEnabled: false, curveSegments: 24 }), fer, 0, -7.9, 0, -Math.PI / 2);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * T; A.poser(cylMm(1.7, 1.7, 6.6, 6), or, Math.cos(a) * 26, -0.4, Math.sin(a) * 26); } A.finir();
  const s = new THREE.Group(); s.rotation.y = -0.25; g.add(s); // support immobile, sur le côté : loin du pied et bien visible du joueur
  const B = assembleur(s); B.poser(tourneMm([[4.1, -3.1], [6, -3.1], [6, -10.4], [0, -10.4], [0, -9.3], [4.1, -9.3], [4.1, -3.1]], 24), noir);
  B.poser(new THREE.BoxGeometry(33, 1.4, 5), noir, 21, -9.7); B.poser(new THREE.BoxGeometry(2.4, 6.4, 5), noir, 37.4, -7.2);
  B.poser(cylMm(2.7, 2.7, 6), or, 37, -5.4, 0, 0, 0, Math.PI / 2); B.poser(cylMm(1.1, 1.1, 13, 10), fer, 45, -5.4, 0, 0, 0, Math.PI / 2); B.poser(heliceMm(5, 2.1, 0.5, 0, 9.4, 12, 6), or, 40, -5.4, 0, 0, 0, -Math.PI / 2); B.poser(cylMm(1.6, 1.6, 5, 12), M(0x3a3f47, 0.2, 0.75), 32.5, -5.4, 0, 0, 0, Math.PI / 2); // étui, tige, ressort et pierre
  B.poser(cylMm(3.3, 3.3, 2, 6), fer, 50.4, -5.4, 0, 0, 0, Math.PI / 2); // vis qui règle la pression
  for (const [x, y, z, e] of [[32.5, -3.4, 4.4, 1], [36, -4.2, 7, 0.8], [42.8, -3, 6.2, 0.8], [45, -4.4, 9.4, 0.55], [33, -7, 6, 0.6]]) B.poser(new THREE.OctahedronGeometry(1.1 * e, 0), feu, x, y, z, 0.4, 0.3, 0.6, 0.6, 1.7, 0.6);
  B.finir();
}
// Conique : sous la roue dentée, une roue en cône de 48 dents mène un pignon conique de 12 dents dont l'axe est à angle droit (rapport exact 4). Les deux cônes ont le même sommet
function monterConique(g, principale, p) {
  const S = -12, or = M(0xd4a83a, 0.95, 0.28), noir = M(0x2b3038, 0.7, 0.4), clair = M(p.couleur, 0.85, 0.3);
  const A = assembleur(principale); A.poser(roueConique(48, 32, 8, 8, 7), clair, 0, S, 0); A.poser(tourneMm([[8, -3.2], [30, -3.2], [30, -2], [8, -2], [8, -3.2]], 32), noir); A.finir();
  const pignon = new THREE.Group(); pignon.position.y = S / 1000; pignon.rotation.set(-Math.PI / 2, Math.PI / 12, 0); pignon.userData = { roue: true, dents: 12, rapport: -4 }; g.add(pignon);
  const B = assembleur(pignon); B.poser(roueConique(12, 8, 32, 8), or, 0, 0, 0); B.poser(cylMm(1.8, 1.8, 33, 14), noir, 0, 19.5); B.poser(cylMm(3.4, 4.2, 2.4, 6), noir, 0, 35.4); B.finir();
  const C = assembleur(g); // palier immobile, enfilé au bout de l'axe : il tient les deux axes à 90°
  C.poser(tourneMm([[4.1, -3.4], [5.8, -3.4], [5.8, S + 3.6], [4.1, S + 3.6], [4.1, -3.4]], 24), or); C.poser(new THREE.BoxGeometry(8.4, 5.6, 8.4), or, 0, S); C.finir();
}
// 27/12 : même mécanisme, mais ouvert : grandes fenêtres, couronne conique de laiton creuse et boulonnée, on voit le pignon à angle droit tourner au travers
function monterConiqueOuvert(g, principale, p) {
  const S = -12, or = M(0xd9a93c, 0.95, 0.26), noir = M(0x2b3038, 0.7, 0.4), clair = M(p.couleur, 0.85, 0.26), rouge = M(0xb8322a, 0.35, 0.4);
  const A = assembleur(principale); A.poser(roueConique(48, 32, 8, 8, 21), or, 0, S, 0);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; A.poser(cylMm(1.5, 1.5, 5.6, 6), or, Math.cos(a) * 29.2, 0.6, Math.sin(a) * 29.2); A.poser(cylMm(0.7, 0.7, 0.5, 6), noir, Math.cos(a) * 29.2, 3.4, Math.sin(a) * 29.2); }
  A.poser(tourneMm([[7.2, 2.2], [10.2, 2.2], [10.2, 3], [7.2, 3], [7.2, 2.2]], 32), or); A.finir();
  const pignon = new THREE.Group(); pignon.position.y = S / 1000; pignon.rotation.set(-Math.PI / 2, Math.PI / 12, 0); pignon.userData = { roue: true, dents: 12, rapport: -4 }; g.add(pignon);
  const B = assembleur(pignon); B.poser(roueConique(12, 8, 32, 8), clair, 0, 0, 0); B.poser(cylMm(1.8, 1.8, 33, 14), noir, 0, 19.5); B.poser(cylMm(3.4, 4.2, 2.4, 6), or, 0, 35.4); B.poser(cylMm(3.2, 3.2, 1.6, 20), rouge, 0, 18); B.finir();
  const C = assembleur(g); C.poser(tourneMm([[4.1, -3.9], [5.8, -3.9], [5.8, S + 3.6], [4.1, S + 3.6], [4.1, -3.9]], 24), noir); C.poser(new THREE.BoxGeometry(8.4, 5.6, 8.4), rouge, 0, S); C.finir(); // palier immobile : il tient les deux axes à 90°
}
function engrenage(p) {
  const R = ROUES[p.id] || ROUES[p.forme] || ROUES.standard, g = new THREE.Group();
  const mat = p.id === 'engrenage-rouille' ? matPiece(p.couleur, { metalness: 0.55, roughness: 0.85, clearcoat: 0 }, 'rouille')
    : p.id === 'engrenage-horloger' ? matPiece(p.couleur, { metalness: 0.8, roughness: 0.25 }, 'grave')
    : R.helice ? M(p.couleur, 0.55, 0.3) // dents en hélice : un peu moins miroir, leur pente se lit
    : p.forme === 'briquet' ? M(new THREE.Color(p.couleur).lerp(new THREE.Color(0xe08a4a), 0.3), 0.92, 0.3) : M(p.couleur, 0.85, 0.28);
  if (p.forme === 'planetaire') { monterPlanetaire(g, R, p, M); g.userData.R = R; return g; } // couronne dentée dehors ET dedans : pas de moyeu plein
  const principale = roueDentee(R.r, R.pas, p.forme === 'bois' ? matPiece(p.couleur, { metalness: 0, roughness: 0.55, clearcoat: 0.3 }, 'bois') : mat, { ajours: R.ajours ?? (R.trous ? 0 : p.forme === 'fin' ? 6 : 5), abime: R.abime, trous: R.trous, fins: R.fins, helice: R.helice, cone: R.cone, larges: R.larges, ep: R.ep || (R.fins ? 0.0022 : 0.0035) });
  principale.userData.rapport = 1;
  g.add(principale);
  if (p.id === 'engrenage-horloger') { // rubis d'horlogerie au centre et anneau de laiton
    ajouter(principale, new THREE.SphereGeometry(0.0022, 16, 10), M(0xe0115f, 0.2, 0.05, { emissive: 0x6a0020, emissiveIntensity: 0.5 }), 0, 0.0028, 0).scale.y = 0.5;
    const an = ajouter(principale, new THREE.TorusGeometry(R.r * 0.3, 0.0006, 6, 48), M(0xd4a83a, 1, 0.25), 0, 0.0013, 0); an.rotation.x = Math.PI / 2;
  }
  if (p.id === 'engrenage-rouille') for (let i = 0; i < 6; i++) { // coulures de rouille et écailles de peinture
    const a = i * 1.1, t = ajouter(principale, new THREE.CircleGeometry(0.0025 + (i % 3) * 0.0012, 7), M(0x6b2e12, 0.2, 1), Math.cos(a) * R.r * 0.8, 0.0019, Math.sin(a) * R.r * 0.8); t.rotation.x = -Math.PI / 2; t.castShadow = false;
  }
  if (p.forme === 'turbo') {
    const halo = ajouter(g, new THREE.TorusGeometry(R.r + 0.004, 0.0018, 8, 64), lueur(0xff5a2a));
    halo.rotation.x = Math.PI / 2; halo.castShadow = false;
  }
  if (p.forme === 'double') for (const s of [-1, 1]) { // deux satellites qui engrènent sur la grande roue
    const rs = 0.02, sat = roueDentee(rs, R.pas, mat, { ajours: 3 });
    sat.position.x = s * (R.r + rs);
    sat.userData.rapport = -principale.userData.dents / sat.userData.dents;
    sat.rotation.y = Math.PI / sat.userData.dents;
    g.add(sat);
  }
  if (p.forme === 'graisse') { const md = modeleDetaille('engrenage-graisse', M(0xe8a92c, 0, 0.12, { emissive: 0x4a2c00, emissiveIntensity: 0.5 }), 0); if (md) principale.add(md); } // graisseur, tubes et graisse : solidaires de la roue (pieces6.py)
  if (p.forme === 'briquet') monterBriquet(g, principale);
  if (p.forme === 'conique') (PIECES_AVANT_27_12 ? monterConique : monterConiqueOuvert)(g, principale, p);
  if (p.forme === 'helicoidal') monterHelicoidal(g, principale, M);
  if (p.forme === 'bois') monterBois(principale, M);
  g.userData.R = R;
  return g;
}

// ---------------------------------------------------------------- Ressort (autour du manche)
function ressort(p) {
  const g = new THREE.Group(), mat = M(p.couleur, 0.8, 0.25);
  const helice = (spires, rayon, fil, x = 0) => {
    // Spires de bout jointives (comme un vrai ressort de compression : il appuie bien à plat), spires utiles au milieu
    const pts = [], n = spires * 24, long = NZ1 - NZ0 - 0.006, jointe = 2.2 * fil, utile = long - 2 * jointe;
    for (let k = 0; k <= n; k++) {
      const a = (k / 24) * Math.PI * 2, s = k / 24; // s = numéro de spire (0 → spires)
      const z = s < 1 ? s * jointe : s > spires - 1 ? jointe + utile + (s - spires + 1) * jointe : jointe + ((s - 1) / Math.max(1, spires - 2)) * utile;
      pts.push(new THREE.Vector3(x + Math.cos(a) * rayon, HY + Math.sin(a) * rayon, NZ0 + 0.003 + z));
    }
    ajouter(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, fil, 10), mat);
  };
  // Bande plate (fil méplat) enroulée : largeur portée par l'axe du manche (z)
  const ruban = (spires, r0, r1, larg, { ry = 1, avance = null, depart = 0.003 } = {}) => {
    const n = spires * 32, long = NZ1 - NZ0 - 0.006 - larg, pos = [], idx = [];
    for (let k = 0; k <= n; k++) {
      const s = k / n, a = s * spires * Math.PI * 2, r = r0 + (r1 - r0) * s, z = NZ0 + depart + larg / 2 + (avance ?? long) * s;
      const x = Math.cos(a) * r, y = HY + Math.sin(a) * r * ry;
      pos.push(x, y, z - larg / 2, x, y, z + larg / 2);
      if (k) { const b = 2 * k; idx.push(b - 2, b - 1, b, b - 1, b + 1, b); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    ajouter(g, geo, M(p.couleur, 0.85, 0.22, { side: THREE.DoubleSide }));
  };
  switch (p.id) {
    // Matelas : spires larges, aplaties, en fil méplat — douce et régulière (Précision +), peu de détente (Élan −)
    case 'ressort-matelas': ruban(5, 0.0135, 0.0135, 0.0026, { ry: 0.55 }); return g;
    // Spirale : ressort en volute (bande enroulée en spirale conique, les spires rentrent les unes dans les autres) — détente et rebond, mais vrille (Précision −)
    // 10/12 (Louis) : modèle Blender (outils/blender/pieces5.py), placé dans la place LIBRE du manche (après le pied et son pignon,
    // au-dessus des voyants) : il ne traverse aucune pièce, quel que soit l'engrenage (vérifié par tests/ressort-collisions.html)
    // Poussoir (26/12) : gros bouton creusé pour le pouce au bout du manche ; le ressort est derrière (pieces6.py)
    case 'ressort-poussoir': { const md = modeleDetaille('ressort-poussoir', M(p.couleur, 0.35, 0.35), HY); if (md) { g.add(md); return g; } helice(6, 0.0112, 0.00125); return g; }
    case 'ressort-spirale': { const md = modeleDetaille('ressort-spirale', M(p.couleur, 0.85, 0.22), HY); if (md) { g.add(md); return g; }
      ruban(6, 0.0076, 0.0125, 0.004, { avance: 0.0335, depart: 0.0345 }); return g; }
    // Titane : fil fin, spires fines et très serrées (Élan ++, léger) ; bagues d'extrémité anodisées bleues
    case 'ressort-titane': {
      helice(24, 0.009, 0.00075);
      for (const z of [NZ0 + 0.003, NZ1 - 0.003]) { const b = ajouter(g, new THREE.TorusGeometry(0.009, 0.0012, 8, 32), M(0x2f6fd6, 0.9, 0.25), 0, HY, z); }
      return g;
    }
  }
  switch (p.forme) {
    // Dynamo (26/12) : bobine de cuivre qui coulisse autour d'un aimant fixé au manche. Quand elle se détend, le fil passe devant l'aimant : du courant (Arc +),
    // et l'aimant retient le fil (Rotation −, Élan −). Tout tient dans la place libre du manche (z de 43 à 75 mm : le plus gros pignon, celui du Grand engrenage, s'arrête avant) ; l'aimant ne se comprime pas (userData.rigide)
    case 'dynamo': {
      const s = new THREE.Group(); s.position.y = HY; s.rotation.x = Math.PI / 2; g.add(s); // Y de l'assembleur → axe du manche (z)
      const B = assembleur(s), cuivre = M(p.couleur, 0.95, 0.24), h = heliceMm(5, 11.8, 1.15, 46.5, 68.3, 26, 7), bout = (a, b) => heliceMm(1.5, 11.8, 1.15, a, b, 26, 7);
      B.poser(h, cuivre); B.poser(bout(44.2, 46.5), cuivre, 0, 0, 0, 0, Math.PI); B.poser(bout(68.3, 70.6), cuivre); B.finir();
      const f = new THREE.Group(); f.position.set(0, HY, 0.057); f.rotation.x = Math.PI / 2; f.userData = { rigide: 0.057, roue: true }; g.add(f); // « roue » : launcher.js garde ce groupe à part quand il fusionne le lanceur
      const A = assembleur(f), tube = (a, b, r1, r0 = 6.8) => tourneMm([[r0, a], [r1, a], [r1, b], [r0, b], [r0, a]], 32), noir = M(0x23272e, 0.6, 0.4);
      A.poser(tube(-12, 0, 9.3), M(0xd63031, 0.35, 0.35)); A.poser(tube(0, 12.5, 9.3), M(0xdfe6ee, 0.6, 0.3)); // aimant : pôle rouge, pôle clair
      A.poser(tube(-13.2, -12, 9.6), noir); A.poser(tube(12.5, 13.7, 9.6), noir);
      A.poser(tube(16.5, 18, 12.4, 7.8), M(0xd4a83a, 0.95, 0.28)); A.poser(new THREE.SphereGeometry(1.7, 12, 8), new THREE.MeshBasicMaterial({ color: 0x5fe3ff }), 0, 17.2, -12.4); // bague de sortie et son témoin
      A.finir();
      break;
    }
    case 'lamelles': ressortLamelles(g, p, HY, M); break;
    case 'air': ressortAir(g, p, HY, M); break;
    case 'souple': helice(6, 0.0095, 0.0009); break;
    case 'renforce': helice(15, 0.0095, 0.0016); break;
    case 'catapulte': {
      helice(11, 0.0115, 0.0019);
      for (const s of [-1, 1]) ajouter(g, new THREE.BoxGeometry(0.004, 0.004, 0.05), M(0x5a2300, 0.3, 0.5), s * 0.018, HY, NZ1 - 0.02);
      break;
    }
    case 'detente': helice(9, 0.0058, 0.0012, -0.0125); helice(9, 0.0058, 0.0012, 0.0125); break;
    default: helice(10, 0.0095, 0.0012);
  }
  return g;
}

// ---------------------------------------------------------------- Le lanceur complet
// equipe : { engrenage, ressort } ; renvoie { racine, parts: { corps, engrenage, ressort }, voyants }
export function creerLanceur(equipe) {
  const racine = new THREE.Group();
  const sombre = M(0x23262c, 0.5, 0.4), acier = M(0x8f99a4, 0.9, 0.28), coque = M(0xd35400, 0.3, 0.4), accent = M(0xffd36b, 0.4, 0.35);


  // Engrenage choisi : sous le boîtier, sur l'axe de la toupie
  const eng = engrenage(PIECE[equipe.engrenage] || PIECE['engrenage-standard']);
  eng.position.set(0, HY - 0.012, LZ);
  const R = eng.userData.R;

  // Corps : boîtier à emblème, manche rond à voyants, et le PIED, qui porte le pignon central engrené sur l'engrenage
  const corps = new THREE.Group();
  const dessus = M(0xffffff, 0.2, 0.4, { map: textureFace() });
  const profil = [[0, -0.008], [0.03, -0.008], [0.034, -0.005], [0.034, 0.005], [0.031, 0.008], [0, 0.008]].map(([x, y]) => new THREE.Vector2(x, y));
  const boitier = modeleDetaille('lanceur-boitier', coque, HY); // modèle détaillé (Blender) : crans de prise, vis
  if (boitier) { boitier.position.z = LZ; corps.add(boitier); } else ajouter(corps, new THREE.LatheGeometry(profil, 64), coque, 0, HY, LZ);
  ajouter(corps, new THREE.CircleGeometry(0.0305, 64), dessus, 0, HY + 0.0081, LZ).rotation.x = -Math.PI / 2;
  ajouter(corps, new THREE.TorusGeometry(0.0325, 0.0018, 10, 64), accent, 0, HY + 0.0065, LZ).rotation.x = Math.PI / 2;
  if (!boitier) for (let i = 0; i < 8; i++) { // rivets sur la tranche (le modèle détaillé a ses propres vis)
    const a = (i / 8) * Math.PI * 2;
    ajouter(corps, new THREE.SphereGeometry(0.0016, 10, 6), acier, Math.cos(a) * 0.0342, HY, LZ + Math.sin(a) * 0.0342);
  }
  ajouter(corps, new THREE.CylinderGeometry(0.004, 0.004, 0.014, 16), acier, 0, HY - 0.014, LZ); // axe de la toupie
  // Pied : colonne verticale juste à côté de l'engrenage, avec le pignon central à la hauteur de l'engrenage
  const pignon = roueDentee(0.011, R.pas, acier, { ep: 0.0045, moyeu: 0xd35400, helice: -(R.helice || 0), cone: -(R.cone || 0) });
  const n = pignon.userData.dents;
  const rp = (n * R.pas) / (Math.PI * 2); // rayon exact du pignon pour ce pas
  pignon.position.set(0, HY - 0.012, LZ + R.r + rp);
  pignon.rotation.y = Math.PI / n; // ses dents tombent entre celles de l'engrenage
  if (R.helice) pignon.rotation.y = (0.5 - eng.children[0].userData.dents / 4 + n / 4) * Math.PI * 2 / n; // calage exact quel que soit le nombre de dents (38 : dent contre dent avec la formule ci-dessus)
  pignon.userData.rapport = -eng.children[0].userData.dents / n;
  corps.add(pignon);
  const pz = pignon.position.z;
  const pied = modeleDetaille('lanceur-pied', sombre, 0); // modèle détaillé (Blender) : socle, jonc, colonne, collier
  if (pied) { pied.position.z = pz; corps.add(pied); } else {
    ajouter(corps, new THREE.CylinderGeometry(0.018, 0.021, 0.005, 32), sombre, 0, 0.0025, pz);
    ajouter(corps, new THREE.TorusGeometry(0.0195, 0.0014, 8, 32), accent, 0, 0.005, pz).rotation.x = Math.PI / 2;
    ajouter(corps, new THREE.CylinderGeometry(0.0042, 0.0055, HY, 16), acier, 0, HY / 2, pz);
    ajouter(corps, new THREE.CylinderGeometry(0.0065, 0.0065, 0.006, 16), sombre, 0, HY, pz); // collier qui tient le manche
  }
  // Manche : une tige ronde (le ressort l'entoure et peut en glisser), terminée par une butée
  const long = NZ1 - NZ0, NZ = (NZ0 + NZ1) / 2;
  const manche = modeleDetaille('lanceur-manche', coque, HY); // modèle détaillé : bagues de prise, butée
  if (manche) { manche.position.z = NZ0; corps.add(manche); } else {
    ajouter(corps, new THREE.CylinderGeometry(0.0055, 0.0055, long, 20), coque, 0, HY, NZ).rotation.x = Math.PI / 2;
    ajouter(corps, new THREE.CylinderGeometry(0.0072, 0.0072, 0.004, 20), accent, 0, HY, NZ1 - 0.002).rotation.x = Math.PI / 2;
  }
  const voyants = [];
  for (let i = 0; i < 4; i++) {
    const v = ajouter(corps, new THREE.SphereGeometry(0.0022, 12, 8), M(0x3fcf6e, 0, 0.3, { emissive: 0x3fcf6e, emissiveIntensity: 0.1 }), 0, HY + 0.0052, NZ0 + 0.012 + i * ((long - 0.024) / 3));
    v.scale.y = 0.6;
    voyants.push(v.material);
  }
  racine.add(corps);
  racine.add(eng);

  // Ressort : autour du manche (il se comprime quand on charge)
  const res = ressort(PIECE[equipe.ressort] || PIECE['ressort-standard']);
  racine.add(res);

  for (const [id, g] of [[equipe.engrenage, eng], [equipe.ressort, res]]) if (mesSkins.has(id)) habillerSkin(g, id, PIECE[id]?.couleur, mesSkins.get(id)); // skin mythique
  // (10/12, Louis : « regarde les ombres du lanceur sur le bureau ») : les modèles détaillés (boîtier, pied, manche) et le ressort
  // ne projetaient AUCUNE ombre (seul l'engrenage en avait une) → toute pièce opaque du lanceur fait son ombre
  racine.traverse(o => { if (o.isMesh && ![].concat(o.material).some(m => m.transparent)) o.castShadow = true; });
  return { racine, parts: { corps, engrenage: eng, ressort: res }, voyants, base: { engrenageZ: LZ, ressortZ0: NZ0 } };
}

export function libererLanceur(l) {
  l.racine.traverse(o => { if (o.isMesh) { if (!o.userData.geoPartagee) o.geometry.dispose(); if (!o.userData.matPartage) [].concat(o.material).forEach(m => { if (m.map !== faceTex) m.dispose(); }); } });
  l.racine.removeFromParent();
}

// Animation en partie : l'engrenage tourne pendant la charge, le ressort se comprime selon la jauge, les voyants s'allument
export function animerLanceur(l, dt, charge, actif) {
  tournerEngrenages(l, dt * (actif ? 2 + charge * 25 : 0.5));
  const k = 1 - 0.45 * charge;
  l.parts.ressort.scale.z = k;
  l.parts.ressort.position.z = NZ1 * (1 - k); // le ressort se tasse contre la butée
  for (const o of l.parts.ressort.children) if (o.userData.rigide) { o.scale.y = 1 / k; o.position.z = (o.userData.rigide - NZ1 * (1 - k)) / k; } // l'aimant de la dynamo, fixé au manche, ne bouge pas
  l.voyants.forEach((m, i) => { m.emissiveIntensity = charge > i / 4 ? 1.4 : 0.1; });
}

// L'engrenage choisi entraîne le pignon central du pied (et ses satellites) : rapports de denture exacts
export function tournerEngrenages(l, da, avecPignon = true) {
  for (const r of l.parts.engrenage.children) if (r.userData.roue) r.rotation.y += da * r.userData.rapport;
  if (avecPignon) for (const r of l.parts.corps.children) if (r.userData.roue) r.rotation.y += da * r.userData.rapport;
}

// Un engrenage ou un ressort seul (écran d'inspection)
export function creerPieceLanceur(id) {
  const p = PIECE[id];
  const g = p.slot === 'engrenage' ? engrenage(p) : ressort(p);
  if (mesSkins.has(id)) habillerSkin(g, id, p.couleur, mesSkins.get(id));
  return g;
}
