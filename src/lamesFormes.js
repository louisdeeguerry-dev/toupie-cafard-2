// Lames déployables : formes et mécanisme (27/12/2026). Partagé par le jeu (physics.js : elles s'ouvrent avec la rotation) et par les pièces
// (topMesh.js : lames rangées des couronnes, vues dans l'atelier et les boîtes). La PORTÉE n'est pas décidée ici : on reçoit la distance voulue
// et on trouve l'ouverture qui y met exactement le point le plus loin de la lame. Un style ne change donc que l'allure, jamais une stat.
import * as THREE from 'three';
import { mergeGeometries } from '../vendor/jsm/loaders/BufferGeometryUtils.js';

export const LAME_GLISSE = 0.8, LAME_EPAIS = 0.0009; // part de segment qui sort, épaisseur (m)
const OUVERTE = 40 * Math.PI / 180;
// Un segment du sabre : arc plat de rayon rho (centre du cercle à l'origine), dos épais et sombre côté creux, tranchant poli côté bombé
function segmentSabre(rho, s0, s1, w, pointe) {
  const n = 12, pos = [], col = [], h = LAME_EPAIS / 2, SOMBRE = [0.4, 0.47, 0.6], CLAIR = [0.95, 0.98, 1];
  const coupe = k => {
    const v = k / n, f = pointe ? Math.sqrt(Math.max(0, 1 - Math.max(0, (v - 0.45) / 0.55) ** 1.7)) : k === 0 ? 0.55 : 1; // talon arrondi
    return [[-1.3, -h], [-1.3, h], [-0.35, h], [0.7, 0], [-0.35, -h]].map(([d, y]) => { // dos bas, dos haut, arête haute, fil, arête basse
      const s = s0 + (s1 - s0) * v - (pointe ? 0 : (0.7 - d) * 0.4 * w * v), r = rho + d * w * f, a = s / rho; // bout coupé en biais, comme un cutter
      return [r * Math.sin(a), y, -r * Math.cos(a)];
    });
  };
  const tri = (a, b, c, k) => { pos.push(...a, ...b, ...c); for (let q = 0; q < 3; q++) col.push(...k); };
  for (let k = 0; k < n; k++) {
    const A = coupe(k), B = coupe(k + 1);
    for (let q = 0; q < 5; q++) { const p = (q + 1) % 5, c = q === 2 || q === 3 ? CLAIR : SOMBRE; tri(A[q], B[p], B[q], c); tri(A[q], A[p], B[p], c); }
  }
  const D = coupe(0), F = coupe(n);
  for (let q = 1; q < 4; q++) { tri(D[0], D[q + 1], D[q], SOMBRE); tri(F[0], F[q], F[q + 1], SOMBRE); }
  return geo(pos, col);
}
function geo(pos, col) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals(); // facettes franches
  return g;
}

// ---------------------------------------------------------------- Styles : l'allure des lames suit la pièce qui les porte
// n lames · w largeur (× rayon) · min / max corde d'un segment (× rayon) · rho cintrage · colonnes : positions v le long de la lame ·
// t : positions en travers (0 = dos, 1 = fil) · y : hauteur de chaque ligne (× demi-épaisseur) · dos(v), fil(v) : bords (× largeur) · c(k, j) : couleur
const lin = (n, f = v => v) => Array.from({ length: n + 1 }, (_, i) => f(i / n)), borne = x => Math.max(0, Math.min(1, x));
const talon = v => 0.5 + 0.5 * borne(v * 7), fuseau = (v, d = 0.45, p = 1.7) => Math.sqrt(Math.max(0, 1 - borne((v - d) / (1 - d)) ** p));
const ACIER = [0.46, 0.52, 0.62], POLI = [0.97, 0.98, 1], NOIR = [0.13, 0.11, 0.19];
const cellules = [0, 0.03, 0.2, 0.215, 0.36, 0.375, 0.52, 0.535, 0.67, 0.685, 0.8, 0.815, 0.88, 0.93, 0.965, 0.99, 1];
const STYLES = {
  // Couteau pliant : dos droit, pointe rabattue, onglet pour l'ouvrir ; il sort de la fente de la couronne
  'couronne-canif': { n: 4, w: 0.082, min: 0.66, max: 0.92, rho: (R, L) => Math.max(4 * R, 1.5 * L), fente: true, colonnes: lin(16), t: [0, 0.5, 1], y: [1, 1, 0],
    dos: v => talon(v) * (v < 0.62 ? 1 : 1 - ((v - 0.62) / 0.38) ** 0.75), fil: v => 0.8 * talon(v) * fuseau(v, 0.7, 2.2), c: (k, j) => j === 1 ? POLI : k === 5 || k === 6 ? [0.3, 0.33, 0.4] : ACIER },
  // Feuille d'éventail : étroite au pivot, large au bout, plissée dans la longueur
  'couronne-eventail': { n: 4, w: 0.19, min: 0.8, max: 1.08, rho: (R, L) => Math.max(1.6 * R, L), pas: 0.0021, colonnes: [...lin(10, v => v * 0.8), 0.84, 0.88, 0.92, 0.95, 0.98, 1], t: lin(8), y: [-1, 1, -1, 1, -1, 1, -1, 1, -1], plis: true,
    dos: v => (0.16 + 1.05 * borne(v / 0.8)) * fuseau(v, 0.8, 2), fil: v => (0.14 + 0.72 * borne(v / 0.8)) * fuseau(v, 0.8, 2),
    c: (k, j) => k >= 13 ? [0.85, 0.55, 0.12] : k >= 9 ? (j % 2 ? [0.5, 0.26, 0.85] : [0.34, 0.15, 0.62]) : j % 2 ? [1, 0.92, 0.76] : [0.8, 0.62, 0.4], matiere: { metalness: 0.05, roughness: 0.55 } },
  // Faux : trois longues lames noires très courbes, qui s'effilent jusqu'au bout ; seul le fil luit
  'couronne-faucheuse': { n: 3, w: 0.14, min: 0.95, max: 1.35, rho: (R, L) => Math.max(0.95 * R, 0.62 * L), colonnes: lin(20), t: [0, 0.14, 0.46, 1], y: [1.5, 1, 1, 0],
    dos: v => 0.95 * talon(v) * (1 - v) ** 0.62, fil: v => 0.6 * talon(v) * (1 - v) ** 0.62, c: (k, j) => j === 2 ? [0.95, 0.91, 1] : j === 0 ? [0.55, 0.42, 0.2] : NOIR,
    matiere: { metalness: 0.6, roughness: 0.25, emissive: 0x8a5cff, emissiveIntensity: 0.16 } },
  // Pan de parapluie : une baleine d'acier devant, la toile rayée derrière ; un bras relie chaque pivot au manche
  'ame-parapluie': { n: 4, w: 0.12, min: 0.7, max: 1.15, rho: (R, L) => Math.max(1.8 * R, 1.1 * L), colonnes: lin(16), t: [0, 0.3, 0.6, 0.86, 1], y: [0.5, 0.5, 0.5, 1.5, 0.8],
    dos: v => 1.35 * Math.sin(Math.PI * (0.1 + 0.9 * v)) ** 0.7 * (1 - 0.1 * v), fil: v => 0.24 * (1 - 0.8 * v), c: (k, j) => j === 3 ? POLI : j === 1 ? [0.95, 0.96, 1] : [0.1, 0.36, 0.78],
    matiere: { metalness: 0.15, roughness: 0.45 }, bras: { r0: 0.39, l: 0.026, h: 0.0009, couleur: 0xc9d0d8 } },
  // Aile de libellule : voile translucide et nervures
  'ame-libellule': { n: 4, w: 0.13, min: 0.78, max: 1.15, rho: (R, L) => Math.max(3 * R, 1.6 * L), colonnes: cellules, t: [0, 0.07, 0.46, 0.53, 0.92, 1], y: [1, 0.6, 1, 1, 0.6, 1],
    dos: v => (0.3 + 0.95 * Math.sin(borne(v / 0.65) * Math.PI / 2)) * fuseau(v, 0.65, 2.2), fil: v => (0.22 + 0.4 * Math.sin(borne(v / 0.65) * Math.PI / 2)) * fuseau(v, 0.65, 2.2),
    c: (k, j) => j % 2 === 0 || (k % 2 === 0 && k < 12) ? [0.05, 0.2, 0.24] : k >= 11 && j === 3 ? [0.95, 0.75, 0.25] : [0.62, 1, 0.95],
    matiere: { metalness: 0.1, roughness: 0.15, transparent: true, opacity: 0.8, emissive: 0x5fe0d0, emissiveIntensity: 0.18 }, bras: { r0: 0.39, l: 0.018, h: 0.0009, couleur: 0x1f8f86 } },
  // Régulateur : des poids de laiton glissent sur les bras quand elle tourne et poussent le talon des lames
  'base-masselottes': { n: 4, w: 0.095, min: 0.66, max: 1.15, rho: (R, L) => Math.max(1.5 * R, 0.95 * L), colonnes: lin(14), t: [0, 0.45, 1], y: [1, 1, 0],
    dos: v => 1.2 * talon(v) * fuseau(v), fil: v => 0.7 * talon(v) * fuseau(v), c: (k, j) => j ? POLI : k < 4 ? [0.9, 0.62, 0.2] : ACIER, bras: { r0: 0.4, l: 0.036, h: 0.0012, couleur: 0x8d97a3 }, poids: true },
  // Lame plate de tiroir : droite, bout carré, talon de bois ; elle coulisse dans une glissière qui part de la base
  'base-tiroirs': { n: 4, w: 0.105, min: 0.66, max: 1.1, rho: (R, L) => Math.max(9 * R, 3 * L), colonnes: [0, 0.05, 0.1, 0.2, 0.22, 0.4, 0.6, 0.8, 0.95, 1], t: [0, 0.62, 1], y: [1, 1, 0],
    dos: v => 1.05 * talon(v) * (v > 0.95 ? 1 - (v - 0.95) * 5 : 1), fil: v => 0.75 * talon(v) * (v > 0.95 ? 1 - (v - 0.95) * 5 : 1), c: (k, j) => k < 3 ? [0.5, 0.26, 0.12] : k === 3 ? [0.9, 0.65, 0.2] : j ? POLI : ACIER, bras: { r0: 0.4, l: 0.075, h: 0.0009, couleur: 0x6b3f22 } },
};
for (const id in STYLES) STYLES[id].id = id;
const SABRE = { id: 'sabre', n: 4 };
// Une seule allure à la fois : celle de la couronne d'abord (elle loge les lames), puis de l'âme, puis de la base
export const styleLames = equipe => STYLES[equipe?.couronne] || STYLES[equipe?.ame] || STYLES[equipe?.base] || SABRE;

// i : rang du segment. Le talon arrondi n'existe qu'au pivot ; les segments suivants gardent leur largeur sous le précédent
const profil = (S, v, dernier, i) => { const q = dernier ? (i ? Math.max(0.3, v) : v) : i ? 0.3 : Math.min(v, 0.3); return [S.dos(q), S.fil(q)]; };
function segmentForme(S, rho, s0, s1, w, dernier, i) {
  const V = S.colonnes, m = S.t.length, h = LAME_EPAIS / 2, pos = [], col = [];
  const point = (k, j, sens) => {
    const [d, f] = profil(S, V[k], dernier, i), r = rho + w * (-d + (d + f) * S.t[j]), a = (s0 + (s1 - s0) * V[k]) / rho;
    return [r * Math.sin(a), S.plis ? S.y[j] * h * 1.3 * borne(V[k] * 2) + sens * h * 0.7 : sens * S.y[j] * h, -r * Math.cos(a)];
  };
  const milieu = V.findIndex(v => v >= 0.3); // couleur du talon : seulement au pivot
  const quad = (a, b, c, d, k) => { pos.push(...a, ...b, ...c, ...a, ...c, ...d); for (let q = 0; q < 6; q++) col.push(...k); };
  for (let k = 0; k < V.length - 1; k++) {
    for (let j = 0; j < m - 1; j++) {
      const c = S.c(i && V[k] < 0.3 ? milieu : k, j);
      quad(point(k, j, 1), point(k, j + 1, 1), point(k + 1, j + 1, 1), point(k + 1, j, 1), c);
      quad(point(k, j, -1), point(k + 1, j, -1), point(k + 1, j + 1, -1), point(k, j + 1, -1), c);
    }
    quad(point(k, 0, -1), point(k, 0, 1), point(k + 1, 0, 1), point(k + 1, 0, -1), S.c(k, 0));
    quad(point(k, m - 1, 1), point(k, m - 1, -1), point(k + 1, m - 1, -1), point(k + 1, m - 1, 1), S.c(k, m - 2));
  }
  const K = V.length - 1;
  for (let j = 0; j < m - 1; j++) { quad(point(0, j, -1), point(0, j + 1, -1), point(0, j + 1, 1), point(0, j, 1), S.c(0, j)); quad(point(K, j, 1), point(K, j + 1, 1), point(K, j + 1, -1), point(K, j, -1), S.c(K - 1, j)); }
  return geo(pos, col);
}

// Dimensions d'un jeu de lames pour une toupie de rayon R et une portée « deploie » (m) au lancer normal à fond ; max = ouverture au lancer parfait
// (28/12 : dépend du seuil de chute, physics.js, ouvertureParfait ; 1,25 pour les lames rangées de l'atelier)
export function calculerLames(R, deploie, S, max0 = 1.25) {
  const rp = 0.8 * R, T = R + max0 * deploie, sabre = S === SABRE; // T : pointe au lancer parfait
  // Longueur ouverte (pointe à T), arc de rayon rho, puis juste assez de segments pour que la lame fermée tienne sur l'anneau
  const L = Math.max(Math.sqrt(T * T - (rp * Math.sin(OUVERTE)) ** 2) - rp * Math.cos(OUVERTE), (S.min || 0) * R);
  const rho = sabre ? Math.max(1.5 * R, 0.95 * L) : S.rho(R, L), total = 2 * Math.asin(L / 2 / rho), max = (S.max || 1.2) * R;
  let n = 1, s0 = total;
  while (2 * rho * Math.sin(s0 / 2) > max) { n++; s0 = total / (1 + (n - 1) * LAME_GLISSE); }
  const w = sabre ? Math.min(0.13 * R, 0.078 * R + 0.016 * L) : S.w * R * (1 + 0.12 * Math.min(1.5, Math.max(0, L / R - 1)));
  const J = { S, R, rp, T, rho, s0, n, w, pas: S.pas || LAME_EPAIS * 1.1, contour: [[s0, rho]] };
  if (!sabre) { // bords du dernier segment : c'est leur point le plus loin de l'axe qui doit être à la portée
    const larg = w * (1 - 0.12 * (n - 1));
    for (let k = 0; k <= 24; k++) { const v = k / 24, [d, f] = profil(S, v, true, n - 1); J.contour.push([s0 * v, rho - d * larg], [s0 * v, rho + f * larg]); }
  }
  // Fermée : premier angle où tout tient dans le rayon
  let f = OUVERTE, mieux = [9, OUVERTE];
  for (; f < 2.9; f += 0.01) { const d = loin(J, f, 0); if (d <= R) break; if (d < mieux[0]) mieux = [d, f]; }
  if (f >= 2.9) f = mieux[1]; else if (f > OUVERTE) { let a = f - 0.01, b = f; for (let k = 0; k < 20; k++) { const m = (a + b) / 2; if (loin(J, m, 0) <= R) b = m; else a = m; } f = b; }
  J.fermee = f; J.loinMax = loin(J, OUVERTE, 1);
  return J;
}
const _loin = [0, 0];
// Distance à l'axe du point le plus loin (lame du pivot 0 : x vers l'extérieur, z vers l'arrière), et sa place dans _loin
function loin(J, theta, sortie, k = 1) {
  const arc = J.s0 * (1 + (J.n - 1) * LAME_GLISSE * sortie), phi = theta - arc / 2, dec = arc - J.s0 + phi, cx = -Math.sin(phi) * J.rho * k + J.rp, cz = Math.cos(phi) * J.rho * k;
  let max = -1;
  for (const [a, r] of J.contour) { const q = a + dec, x = cx + k * r * Math.sin(q), z = cz - k * r * Math.cos(q), d = x * x + z * z; if (d > max) { max = d; _loin[0] = x; _loin[1] = z; } }
  return Math.sqrt(max);
}
const _m = new THREE.Matrix4(), _s = new THREE.Matrix4();
// Ouvre les lames pour que leur point le plus loin soit à « cible » (m) de l'axe. poser(rang, lame, matrice sans hauteur) ; pointe(lame, x, z)
export function ouvrirLames(J, cible, poser, pointe) {
  // u = ouverture : d'abord le pivot, puis les segments coulissent
  let theta, sortie, k = 1;
  const essai = u => { const q = J.n > 1 ? Math.min(1, u / 0.6) : u; theta = J.fermee + (OUVERTE - J.fermee) * q * (2 - q); sortie = Math.max(0, (u - 0.25) / 0.75); return loin(J, theta, sortie); };
  let a = 0, b = 1;
  if (cible < J.loinMax) for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (essai(m) < cible) a = m; else b = m; }
  if (essai(b) < cible - 1e-7 && b === 1) { a = 1; b = 4; for (let i = 0; i < 22; i++) { k = (a + b) / 2; if (loin(J, theta, sortie, k) < cible) a = k; else b = k; } } // au-delà du lancer parfait (Second souffle) : la lame suit
  loin(J, theta, sortie, k); const lx = _loin[0], lz = _loin[1];
  const arc = J.s0 * (1 + (J.n - 1) * LAME_GLISSE * sortie), N = J.S.n;
  for (let i = 0; i < N; i++) {
    const ang = i / N * Math.PI * 2, c = Math.cos(ang), s = Math.sin(ang);
    for (let j = 0; j < J.n; j++) { // pivot → centre du cercle de la lame → glissement le long de ce cercle
      _m.makeRotationY(ang - theta + arc / 2).setPosition(c * J.rp, 0, -s * J.rp);
      _m.multiply(_s.makeScale(k, 1, k)); _m.multiply(_s.makeTranslation(0, 0, J.rho)); _m.multiply(_s.makeRotationY(-j * J.s0 * LAME_GLISSE * sortie));
      poser(j, i, _m);
    }
    pointe?.(i, c * lx + s * lz, -s * lx + c * lz);
  }
}
// Forme du segment de rang i (0 = au pivot, n − 1 = pointe)
export function geometrieLame(J, i) {
  const { S, rho, s0, n, w } = J, a = i ? 0 : -w * 0.8, b = s0 * rho - (i === n - 1 ? 0 : Math.min(1.4 * w, 0.12 * s0 * rho)), l = w * (1 - 0.12 * i);
  return S === SABRE ? segmentSabre(rho, a, b, l, i === n - 1) : segmentForme(S, rho, i ? 0 : S.plis ? 0 : a, b, l, i === n - 1, i);
}
export const matiereLame = S => new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, metalness: 0.5, roughness: 0.3, emissive: 0xbfd0e6, emissiveIntensity: 0.1, ...S.matiere });

// Lames rangées d'une couronne (atelier, boîtes, collection) : les mêmes, fermées, en un seul maillage. En jeu, celles qui s'ouvrent les remplacent.
const rangees = new Map(), matieres = new Map(); // partagées : un skin ne repeint pas les lames, et rien n'est détruit avec la toupie
export function lamesRangees(id, y) {
  const S = STYLES[id], R = 0.042;
  if (!rangees.has(id)) {
    const J = calculerLames(R, 0.012, S), lots = [];
    ouvrirLames(J, R, (j, i, m) => lots.push(geometrieLame(J, j).applyMatrix4(m).translate(0, S.fente ? ((J.n - 1) / 2 - j) * J.pas : (J.n - 1 - j) * J.pas, 0)));
    if (!S.fente) for (let k = 0; k < S.n; k++) { const a = k / S.n * Math.PI * 2, g = new THREE.CylinderGeometry(0.0030, 0.0034, 0.0014, 6).toNonIndexed(); g.deleteAttribute('uv'); g.translate(Math.cos(a) * J.rp, J.n * J.pas, -Math.sin(a) * J.rp);
      g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => [0.95, 0.66, 0.2]).flat(), 3)); lots.push(g); }
    rangees.set(id, mergeGeometries(lots));
  }
  if (!matieres.has(id)) matieres.set(id, matiereLame(S));
  const g = new THREE.Group(), m = new THREE.Mesh(rangees.get(id), matieres.get(id)); m.userData.geoPartagee = m.userData.matPartage = true;
  g.add(m); g.position.y = y; g.userData.lamesRangees = id; return g;
}
