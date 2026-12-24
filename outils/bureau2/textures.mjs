// Textures du bureau « bois 2 » (24/12/2026), calculées ici : aucune image extérieure, aucune licence.
// Le veinage est une vraie coupe dans un tronc : chaque point de la planche est à une distance du cœur, et cette distance
// donne le cerne (bois clair de printemps, fin trait sombre d'été). Usage : node outils/bureau2/textures.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const SORTIE = fileURLToPath(new URL('../../assets/bureau2/', import.meta.url));
let graine = 1;
const tirage = () => (graine = graine * 16807 % 2147483647) / 2147483647;
const hache = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const doux = t => t * t * (3 - 2 * t), mel = (a, b, t) => a + (b - a) * t, borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const palier = (a, b, x) => doux(borne((x - a) / (b - a)));
// Bruit lissé, périodique en x et en y si px / py sont donnés (texture qui se répète)
function bruit(x, y, s, px = 0, py = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), u = doux(x - xi), v = doux(y - yi), m = (a, n) => n ? ((a % n) + n) % n : a;
  const c = (i, j) => hache(m(xi + i, px), m(yi + j, py), s);
  return mel(mel(c(0, 0), c(1, 0), u), mel(c(0, 1), c(1, 1), u), v) * 2 - 1;
}
const hex = h => [h >> 16, h >> 8 & 255, h & 255];
// Une planche : x le long du fil (0..L), y en travers, en cm. Renvoie [ton 0..1, pore 0..1]
function planche(p, x, y, L) {
  const per = f => Math.round(L * f); // périodes entières : la planche se raccorde à elle-même
  const n = (fx, y2, s) => bruit(x * per(fx) / L, y2, p.s + s, per(fx));
  const dy = y - p.coeur + 1.6 * n(0.05, y * 0.05, 1) + 0.35 * n(0.2, y * 0.25, 2);
  const prof = p.prof + p.pente * Math.sin(2 * Math.PI * (x / L + p.phase)); // le tronc n'est pas droit : flammes au centre
  const r = Math.sqrt(dy * dy + prof * prof) + 0.05 * n(0.6, y * 1.6, 3);
  const c = r / p.cerne + 0.6 * bruit(r * 0.6, 0, p.s + 9), f = c - Math.floor(c), force = 0.55 + 0.45 * bruit(Math.floor(c), 0.5, p.s + 11);
  const cerne = (palier(0.35, 0.9, f) * (1 - palier(0.93, 1, f))) * force;
  const fibre = 0.5 * n(1.1, y * 14, 4) + 0.5 * n(2.6, y * 32, 5);
  const moire = n(0.09, y * 0.12, 6) * 0.6 + n(0.35, y * 0.08, 7) * 0.4; // reflet soyeux, large
  const po = n(2.2, y * 40, 8), pore = palier(0.62, 0.9, po) * (0.35 + 0.65 * cerne);
  return [cerne, fibre, moire, pore];
}
function ecrire(nom, l, h, px, qualite) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${l}x${h}`, '-i', '-', '-quality', String(qualite), '-compression_level', '6', SORTIE + nom], { input: px });
  if (r.status) throw new Error(r.stderr.toString());
}
const poserPx = (b, i, c, k = 1) => { for (let q = 0; q < 3; q++) b[i * 3 + q] = borne(c[q] * k, 0, 255); };
const teinter = (A, B, t) => [mel(A[0], B[0], t), mel(A[1], B[1], t), mel(A[2], B[2], t)];

// 1. Plateau : 7 lames de merisier collées, frise de noyer en 16 secteurs, deux filets clairs. 110 cm de côté.
{
  const N = 1536, D = 110, b = Buffer.alloc(N * N * 3), rug = Buffer.alloc(N * N * 3);
  graine = 4021;
  const bords = [-55, -38.5, -23, -7.5, 9, 24.5, 39, 55.1];
  const lames = bords.slice(1).map((_, i) => ({ s: 100 + i * 31, coeur: (bords[i] + bords[i + 1]) / 2 + (tirage() - 0.5) * 9, prof: 3 + tirage() * 6, pente: 1.5 + tirage() * 2.5, phase: tirage(), cerne: 0.85 + tirage() * 0.5, ton: (tirage() - 0.5) * 0.13, dx: tirage() * 90 }));
  const frise = Array.from({ length: 16 }, (_, i) => ({ s: 900 + i * 17, coeur: tirage() * 6 - 3, prof: 5, pente: 1, phase: tirage(), cerne: 0.55, ton: (tirage() - 0.5) * 0.16 }));
  const clair = hex(0xc8935c), miel = hex(0xb67d48), ete = hex(0x8a5530), noyer = hex(0x6a4228), noyerS = hex(0x3d2416), erable = hex(0xd9b27c);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i + 0.5) / N * D - 55, y = (j + 0.5) / N * D - 55, R = Math.hypot(x, y), k = j * N + i;
    let c, ru;
    if (R < 50.6 || R > 53.9) {
      let q = 0; while (y > bords[q + 1]) q++;
      const p = lames[q], [ce, fi, mo, po] = planche(p, x + 55 + p.dx, y, 130);
      c = teinter(teinter(clair, miel, borne(0.5 + mo * 0.55)), ete, ce * 0.42 + po * 0.22);
      const joint = Math.min(Math.abs(y - bords[q]), Math.abs(y - bords[q + 1]));
      const lum = 1 + p.ton + fi * 0.045 - 0.20 * (1 - palier(0.02, 0.14, joint));
      c = c.map(v => v * lum); ru = 0.50 + ce * 0.05 + po * 0.16 - mo * 0.03;
      // Usure logique : le vernis est poli là où les toupies tournent, le lanceur a mati sa piste (rayon 48,6 cm, devant)
      ru -= 0.05 * (1 - palier(8, 34, R));
      if (R > 53.9) c = c.map(v => v * 0.8);
    } else {
      const a = (Math.atan2(y, x) / (2 * Math.PI) + 1) % 1 * 16, q = Math.floor(a), t = (a - q) * 20.5;
      const [ce, fi, mo, po] = planche(frise[q], t, R - 52, 40);
      c = teinter(noyer, noyerS, borne(0.25 + ce * 0.4 + po * 0.3 - mo * 0.25)); c = c.map(v => v * (1 + frise[q].ton + fi * 0.06));
      const jt = Math.min(t, 20.5 - t); c = c.map(v => v * (0.6 + 0.4 * palier(0, 0.12, jt))); ru = 0.52 + po * 0.15;
      const f = Math.min(Math.abs(R - 50.95), Math.abs(R - 53.55)), filet = 1 - palier(0.13, 0.21, f);
      c = teinter(c, erable.map(v => v * (0.94 + fi * 0.05)), filet * 0.9);
    }
    poserPx(b, k, c); poserPx(rug, k, [0, ru * 255, 0]);
  }
  ecrire('plateau.webp', N, N, b, 84);
  // Rugosité au quart de la taille : le vernis varie doucement
  const M = 512, p2 = Buffer.alloc(M * M * 3);
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { let s = 0; for (let v = 0; v < 3; v++) for (let u = 0; u < 3; u++) s += rug[((j * 3 + v) * N + i * 3 + u) * 3 + 1]; poserPx(p2, j * M + i, [0, s / 9, 0]); }
  ecrire('plateau-vernis.webp', M, M, p2, 80);
}
// 2. Table : 5 larges planches de noyer, 128 cm de côté, se répète dans les deux sens.
{
  const N = 1024, D = 128, b = Buffer.alloc(N * N * 3); graine = 777;
  const bords = [0, 27, 50, 78, 103, 128];
  const P = bords.slice(1).map((_, i) => ({ s: 2000 + i * 41, coeur: (bords[i] + bords[i + 1]) / 2 + (tirage() - 0.5) * 12, prof: 5 + tirage() * 6, pente: 3 + tirage() * 3, phase: tirage(), cerne: 0.8 + tirage() * 0.5, ton: (tirage() - 0.5) * 0.24, bout: tirage() * 128 }));
  const A = hex(0x6b4a35), B = hex(0x553826), S = hex(0x342016);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i + 0.5) / N * D, y = (j + 0.5) / N * D; let q = 0; while (y > bords[q + 1]) q++;
    const p = P[q], [ce, fi, mo, po] = planche(p, x, y, D);
    let c = teinter(teinter(A, B, borne(0.5 + mo * 0.7)), S, ce * 0.42 + po * 0.35);
    const joint = Math.min(y - bords[q], bords[q + 1] - y), bx = Math.abs(((x - p.bout + 64 + D) % D) - 64);
    const cr = Math.min(palier(0.05, 0.32, joint), palier(0.05, 0.3, bx));
    c = c.map(v => v * (1 + p.ton + fi * 0.06) * (0.32 + 0.68 * cr)); poserPx(b, j * N + i, c);
  }
  ecrire('table.webp', N, N, b, 80);
}
// 3. Rebord : 12 douelles de noyer cintrées, bout à bout. u = tour complet, v = du dedans (0) au dehors (1).
{
  const L = 2048, H = 128, b = Buffer.alloc(L * H * 3); graine = 91;
  const P = Array.from({ length: 12 }, (_, i) => ({ s: 4000 + i * 23, coeur: tirage() * 14 - 4, prof: 4, pente: 1.5, phase: tirage(), cerne: 0.75, ton: (tirage() - 0.5) * 0.16 }));
  const A = hex(0x88543a), B = hex(0x6d3f28), S = hex(0x3a1f12), use = hex(0xc78f5c);
  for (let j = 0; j < H; j++) for (let i = 0; i < L; i++) {
    const a = (i + 0.5) / L * 12, q = Math.floor(a), t = (a - q) * 30, v = (j + 0.5) / H, y = v * 9;
    const [ce, fi, mo, po] = planche(P[q], t, y, 60);
    let c = teinter(teinter(A, B, borne(0.5 + mo * 0.7)), S, ce * 0.45 + po * 0.25);
    const jt = Math.min(t, 30 - t); c = c.map(w => w * (1 + P[q].ton + fi * 0.06) * (0.4 + 0.6 * palier(0.02, 0.2, jt)));
    // Arête intérieure polie par les chocs des toupies
    const usure = (1 - palier(0.0, 0.10, Math.abs(v - 0.24))) * borne(0.35 + 0.6 * bruit(i / 34, 0, 5, 60) + 0.3 * bruit(i / 7, 3, 6));
    c = teinter(c, use, usure * 0.55); poserPx(b, j * L + i, c);
  }
  ecrire('rebord.webp', L, H, b, 82);
}
// 4. Cuve : bol tourné dans 16 quartiers de noyer clair collés. Vue de dessus, 1 = bord de l'arène.
// Les filets de laiton sont des courbes de niveau : même hauteur entre deux filets, donc ils se serrent là où la pente est forte.
{
  const N = 1280, b = Buffer.alloc(N * N * 3); graine = 5150;
  const P = Array.from({ length: 16 }, (_, i) => ({ s: 7000 + i * 29, coeur: tirage() * 16 - 4, prof: 4 + tirage() * 4, pente: 2, phase: tirage(), cerne: 0.9 + tirage() * 0.4, ton: (i % 2 ? 0.05 : -0.05) + (tirage() - 0.5) * 0.08 }));
  const A = hex(0xb27a4a), B = hex(0x96602f), S = hex(0x5e3418), L = hex(0xe0b566), L2 = hex(0x8a6428);
  const filets = [1, 2, 3, 4].map(k => Math.sqrt(k / 5));
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = ((i + 0.5) / N - 0.5) * 2, y = ((j + 0.5) / N - 0.5) * 2, r = Math.hypot(x, y), a = ((Math.atan2(y, x) / (2 * Math.PI) + 1.03125) % 1) * 16, q = Math.floor(a), t = a - q;
    const [ce, fi, mo, po] = planche(P[q], (t - 0.5) * r * 21.6 + 30, r * 55, 90);
    let c = teinter(teinter(A, B, borne(0.5 + mo * 0.6)), S, ce * 0.34 + po * 0.22);
    // Le fond reçoit moins de lumière ; le flanc côté lampe (haut gauche) est dans son ombre, le flanc d'en face l'attrape
    const profondeur = 1 - r * r, flanc = (x * 0.88 + y * 0.48) * r;
    let lum = (1 + P[q].ton + fi * 0.05) * 1.2 * (1 - 0.25 * profondeur) * (1 + 0.26 * flanc);
    const joint = Math.min(t, 1 - t) * r * 21.6; lum *= 0.72 + 0.28 * palier(0.02, 0.16, joint);
    lum *= 1 + 0.022 * Math.sin(r * 55 * 9) ; // sillons fins laissés par le tour
    c = c.map(v => v * lum);
    for (const f of filets) { const d = (r - f) * 55, e = 1 - palier(0.20, 0.30, Math.abs(d)); // un bord clair, un bord sombre : le filet est en creux
      c = teinter(c, c.map(v => v * 0.45), (1 - palier(0.3, 0.55, Math.abs(d + 0.15))) * 0.7); c = teinter(c, teinter(L2, L, borne(0.45 + 0.5 * (x * 0.88 + y * 0.48) / (r || 1) + 0.1 * fi)), e); }
    poserPx(b, j * N + i, c);
  }
  ecrire('cuve.webp', N, N, b, 82);
}
