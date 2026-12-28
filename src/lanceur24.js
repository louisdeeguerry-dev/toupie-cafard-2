// 28/12 : engrenages et ressorts des 24 nouvelles pièces (docs/NOUVELLES-PIECES-28-12.md), en millimètres. Appelé par lanceurMesh.js.
// Règle de denture : nombre de dents multiple de 4 et rayon EXACT pour ce nombre (n × pas ÷ 2π) : le calage du pignon du pied (demi-dent) est alors juste.
import * as THREE from 'three';
import { assembleur, tourneMm } from './topMesh.js';
const T = Math.PI * 2, exact = (n, pas) => n * pas / T;
export const ROUES_24 = {
  helicoidal: { r: exact(44, 0.006), pas: 0.006, helice: 0.6, ajours: 4, larges: true, ep: 0.0052 }, // 44 dents, plus grande que le standard (Rotation +), dents à 34°
  planetaire: { r: exact(44, 0.006), pas: 0.006 }, // 44 dents dehors ; dedans : 48 dents, 3 satellites de 12, pignon solaire de 24
  bois: { r: exact(24, 0.0085), pas: 0.0085, ajours: 4, larges: true, ep: 0.0046 }, // 24 grosses dents, petite roue (Rotation −) ; pignon de 8
};
const cyl = (rh, rb, h, s = 20) => new THREE.CylinderGeometry(rh, rb, h, s);
const tour = (n, f, d = 0) => { for (let i = 0; i < n; i++) { const a = d + (i / n) * T; f(a, Math.cos(a), Math.sin(a), i); } };
// Contour denté : sens = 1 dents dehors, −1 dents dedans. Une dent est centrée sur l'angle 0.
const contour = (n, pas, sens = 1) => { const r = n * pas / T, d = T / n, h = pas * 0.33, q = []; for (let i = 0; i < n; i++) for (const [f, s] of [[-0.5, -1.1], [-0.235, -1.1], [-0.125, 1], [0.125, 1], [0.235, -1.1]]) { const a = (i + f) * d, l = r + sens * s * h; q.push([Math.cos(a) * l, Math.sin(a) * l]); } return q; };
const tracer = (cl, pts) => { const s = new cl(); pts.forEach(([x, y], i) => (i ? s.lineTo : s.moveTo).call(s, x, y)); s.closePath(); return s; };
const rond = (r, x = 0, y = 0) => { const t = new THREE.Path(); t.absarc(x, y, r, 0, T, true); return t; };
const plaque = (sh, ep) => { const g = new THREE.ExtrudeGeometry(sh, { depth: ep, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.12, bevelSegments: 1, curveSegments: 12 }); g.translate(0, 0, -ep / 2); g.rotateX(-Math.PI / 2); return g; };

// Hélicoïdal : les dents en biais poussent l'axe de côté ; une butée de bronze à rouleaux, sous la roue, encaisse cette poussée (Équilibre −)
export function monterHelicoidal(g, principale, M) {
  const bronze = M(0xc98a3c, 0.95, 0.28), acier = M(0xdfe5ea, 0.95, 0.2), noir = M(0x2b3038, 0.7, 0.4);
  const A = assembleur(principale); A.poser(tourneMm([[7.4, -3.2], [16, -3.2], [16, -4.4], [7.4, -4.4], [7.4, -3.2]], 40), bronze);
  tour(8, (a, c, s) => A.poser(cyl(1.2, 1.2, 0.9, 6), bronze, c * 11.5, 3.6, s * 11.5)); A.poser(tourneMm([[7.2, 3.1], [13.6, 3.1], [13.6, 3.5], [7.2, 3.5], [7.2, 3.1]], 40), noir); A.finir();
  const B = assembleur(g); // immobile : rouleaux et rondelle d'appui, tenus par l'axe
  tour(12, (a, c, s) => B.poser(cyl(0.95, 0.95, 6.4, 10), acier, c * 12, -5.4, s * 12, 0, -a, Math.PI / 2));
  B.poser(tourneMm([[4.1, -6.4], [16.8, -6.4], [17.2, -6.8], [17.2, -7.8], [16.6, -8.2], [4.1, -8.2], [4.1, -6.4]], 40), bronze); B.poser(tourneMm([[4.1, -3.9], [6.2, -3.9], [6.2, -6.4], [4.1, -6.4], [4.1, -3.9]], 24), noir); B.finir();
}

// Planétaire : la grande couronne (menée par le pied) fait tourner trois satellites sur un porte-satellites fixe ; ils poussent le solaire de trois côtés (Équilibre +).
// 48 dents dedans, 12 par satellite, 24 au solaire, au pas de 4 mm : 24 + 2 × 12 = 48, et (48 + 24) ÷ 3 = 24, donc les trois satellites tombent juste.
export function monterPlanetaire(g, R, p, M) {
  const acier = M(0xcfd6de, 0.95, 0.24), or = M(0xd9a93c, 0.95, 0.26), noir = M(0x2b3038, 0.7, 0.4), rouge = M(0xc0392b, 0.3, 0.4), clair = M(p.couleur, 0.75, 0.3), Q = 4, D = 36 * Q / T;
  const c = new THREE.Group(); c.userData = { roue: true, dents: 44, rapport: 1 }; g.add(c); // premier enfant : c'est lui qui engrène sur le pignon du pied
  const sh = tracer(THREE.Shape, contour(44, R.pas * 1000)); sh.holes.push(tracer(THREE.Path, contour(48, Q, -1).reverse()));
  const A = assembleur(c); A.poser(plaque(sh, 4), clair); tour(12, (a, x, z) => A.poser(cyl(0.9, 0.9, 0.5, 6), or, x * 35.4, 2.45, z * 35.4)); A.finir();
  const soleil = new THREE.Group(); soleil.userData = { roue: true, dents: 24, rapport: -48 / 24 }; g.add(soleil);
  const s2 = tracer(THREE.Shape, contour(24, Q)); s2.holes.push(rond(4.2)); const B = assembleur(soleil); B.poser(plaque(s2, 4), or); B.poser(tourneMm([[4.2, 2], [7.6, 2], [7.6, 3], [4.2, 3], [4.2, 2]], 32), noir); tour(3, (a, x, z) => B.poser(cyl(0.8, 0.8, 0.5, 6), acier, x * 10.4, 2.5, z * 10.4)); B.finir();
  const F = assembleur(g); // porte-satellites fixe, dessous : une étoile à trois bras
  tour(3, (a, x, z) => {
    const sat = new THREE.Group(); sat.position.set(x * D / 1000, 0, z * D / 1000); sat.rotation.y = -a + Math.PI / 12; sat.userData = { roue: true, dents: 12, rapport: 48 / 12 }; g.add(sat); // creux vers le solaire et vers la couronne
    const s3 = tracer(THREE.Shape, contour(12, Q)); s3.holes.push(rond(2.1)); const S = assembleur(sat); S.poser(plaque(s3, 4), acier); S.poser(tourneMm([[2.1, 2], [3.8, 2], [3.8, 2.8], [2.1, 2.8], [2.1, 2]], 24), rouge); S.poser(cyl(0.6, 0.6, 0.4, 8), rouge, 4.7, 2.4, 0); S.finir();
    F.poser(cyl(1.9, 1.9, 8.2, 16), noir, x * D, -1.4, z * D); F.poser(cyl(2.9, 2.9, 0.7, 6), or, x * D, 3.2, z * D);
    F.poser(new THREE.BoxGeometry(D + 3, 1.8, 7), noir, x * D / 2, -4.4, z * D / 2, 0, -a);  F.poser(cyl(5, 5, 1.8, 24), noir, x * D, -4.4, z * D);
  });
  F.poser(tourneMm([[4.1, -3.4], [9, -3.4], [9, -5.6], [4.1, -5.6], [4.1, -3.4]], 32), noir); F.finir();
}

// Bois : roue de charron, bras chevillés, moyeu ferré et deux cordes qui serrent la jante
export function monterBois(principale, M) {
  const fer = M(0x4a4f57, 0.85, 0.45), corde = M(0xe2cf9c, 0, 0.9), cheville = M(0x6b3c18, 0, 0.7), A = assembleur(principale), r = ROUES_24.bois.r * 1000;
  A.poser(tourneMm([[4.1, 2.9], [9.6, 2.9], [9.6, 3.7], [4.1, 3.7], [4.1, 2.9]], 32), fer); A.poser(tourneMm([[7.2, -3], [9.6, -3], [9.6, -3.9], [7.2, -3.9], [7.2, -3]], 32), fer);
  tour(4, (a, c, s) => { A.poser(cyl(0.8, 0.8, 0.7, 6), fer, c * 8.6, 3.9, s * 8.6); for (const d of [-0.07, 0.07]) A.poser(cyl(0.9, 0.9, 1, 8), cheville, Math.cos(a + d) * 24.6, 3.2, Math.sin(a + d) * 24.6); });
  for (const y of [3, -3]) A.poser(new THREE.TorusGeometry(r - 5, 0.6, 5, 48), corde, 0, y, 0, Math.PI / 2);
  A.finir();
}

// À lamelles : deux paquets de lames d'acier cintrées, en ellipse de part et d'autre du manche, comme sous un camion ; elles s'écrasent dans l'axe (z)
export function ressortLamelles(g, p, HY, M) {
  const s = new THREE.Group(); s.position.y = HY; g.add(s);
  const lame = M(p.couleur, 0.85, 0.26), clair = M(0xd5dde6, 0.95, 0.22), or = M(0xd4a83a, 0.95, 0.28), noir = M(0x23272e, 0.6, 0.4), A = assembleur(s), Z = 59, L = 19;
  for (const y of [-10.2, 10.2]) {
    for (const c of [-1, 1]) for (let i = 0; i < 4; i++) { // quatre lames, de plus en plus courtes vers l'extérieur
      const l = L * (1 - 0.22 * i), sh = new THREE.Shape(), z = x => (1.2 + 10.2 * (1 - (x / L) ** 2)) + i * 1.05, n = 14;
      for (let k = 0; k <= n; k++) { const x = -l + 2 * l * k / n; (k ? sh.lineTo : sh.moveTo).call(sh, x, c * z(x)); } for (let k = n; k >= 0; k--) { const x = -l + 2 * l * k / n; sh.lineTo(x, c * (z(x) + 0.9)); } sh.closePath();
      const e = new THREE.ExtrudeGeometry(sh, { depth: 4.4, bevelEnabled: false }); e.translate(0, 0, -2.2); A.poser(e, i % 2 ? clair : lame, 0, y, Z, Math.PI / 2);
    }
    for (const x of [-L, L]) { A.poser(cyl(1.7, 1.7, 5.2, 14), or, x, y, Z); A.poser(cyl(0.8, 0.8, 6, 8), noir, x, y, Z); } // axes qui tiennent les bouts
    for (const c of [-1, 1]) { A.poser(new THREE.BoxGeometry(5.4, 4.6, 5.4), noir, 0, y, Z + c * 13.2); }
  }
  for (const c of [-1, 1]) A.poser(tourneMm([[7.6, -1.1], [10.6, -1.1], [10.6, 1.1], [7.6, 1.1], [7.6, -1.1]], 28), noir, 0, 0, Z + c * 14.8, Math.PI / 2); // colliers sur le manche
  A.finir();
}

// À air : un piston entre dans un cylindre de verre fixé au manche et comprime l'air ; le manomètre le montre. Le cylindre ne se tasse pas (userData.rigide)
export function ressortAir(g, p, HY, M) {
  const tube = (a, b, r1, r0) => tourneMm([[r0, a], [r1, a], [r1, b], [r0, b], [r0, a]], 32), or = M(0xd4a83a, 0.95, 0.26), noir = M(0x23272e, 0.5, 0.45), acier = M(0xd5dde6, 0.95, 0.2), bleu = M(p.couleur, 0.35, 0.3);
  const s = new THREE.Group(); s.position.y = HY; s.rotation.x = Math.PI / 2; g.add(s); // Y de l'assembleur → axe du manche (z)
  const B = assembleur(s); B.poser(tube(43.4, 45.6, 11.4, 7.6), bleu); B.poser(tube(45.6, 61.5, 8.7, 7.6), acier); B.poser(tube(61.2, 62.4, 12.2, 7.6), noir); B.poser(tube(62.4, 63.6, 12.2, 7.6), bleu); B.finir(); // poussoir, tige creuse, piston et son joint
  const f = new THREE.Group(); f.position.set(0, HY, 0.067); f.rotation.x = Math.PI / 2; f.userData = { rigide: 0.067, roue: true }; g.add(f); // « roue » : launcher.js garde ce groupe à part quand il fusionne le lanceur
  const A = assembleur(f); A.poser(tube(-8, -5.6, 14.2, 8.9), or); A.poser(tube(5.8, 7.6, 14.2, 7.6), or); A.poser(tube(7.6, 8, 12.6, 7.6), bleu); tour(4, (a, c, z) => A.poser(cyl(1.2, 1.2, 0.8, 6), noir, c * 13, 8, z * 13), Math.PI / 4);
  tour(4, (a, c, z) => { A.poser(cyl(0.7, 0.7, 13, 8), acier, c * 13.4, 0, z * 13.4); A.poser(cyl(1.2, 1.2, 0.8, 6), noir, c * 13.4, -8.3, z * 13.4); }, Math.PI / 4);
  A.poser(cyl(4.4, 4.4, 2.6, 24), or, 0, 0.6, -16.4, Math.PI / 2); A.poser(cyl(3.7, 3.7, 0.3, 24), M(0xfbf7ea, 0, 0.5), 0, 0.6, -17.8, Math.PI / 2); A.poser(new THREE.BoxGeometry(0.6, 3.4, 0.4), M(0xd62f1f, 0, 0.5), 0.9, -0.4, -18.1, 0, 0, 0.6); A.poser(cyl(1.1, 1.1, 3, 10), or, 0, 0.6, -14, Math.PI / 2); // manomètre, tourné vers le haut
  A.finir();
  const V = assembleur(f); V.poser(tube(-5.6, 5.8, 13, 12.4), new THREE.MeshStandardMaterial({ color: 0xc8f2fa, metalness: 0, roughness: 0.06, transparent: true, opacity: 0.28, depthWrite: false })); V.finir();
}
