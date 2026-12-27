// Fond de la carte du marché noir (27/12/2026) : tapis sombre et lueur de lanterne, rideau, feston. Des images toutes faites plutôt que des
// dégradés CSS : la carte graphique se bloquait 310 ms à l'entrée de la boutique pour les préparer.
// node outils/boutique-carte-marche.mjs      (sharp : D:/Outils/Graphismes-Web)
import { createRequire } from 'node:module'; import { statSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const sharp = createRequire('D:/Outils/Graphismes-Web/')('sharp'), O = fileURLToPath(new URL('../assets/boutique/', import.meta.url));
const L = 170, H = 240, px = Buffer.alloc(L * H * 3), doux = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
let g = 7; const bruit = () => ((g = (g * 16807) % 2147483647) / 2147483647 - 0.5) * 2.2; // grain du tapis, évite les bandes
for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
  const v = y / H, bord = Math.min(x, L - x) / L, k = (0.45 + 0.6 * doux(0, 0.35, v) - 0.3 * doux(0.55, 1, v)) * (0.6 + 0.4 * doux(0, 0.16, bord)), l = Math.max(0, 1 - Math.hypot((x - 32) / 78, (y - 18) / 62)) ** 1.6, n = bruit();
  [12 * k + 105 * l, 33 * k + 58 * l, 27 * k + 16 * l].forEach((c, i) => { px[3 * (y * L + x) + i] = Math.min(255, Math.max(0, Math.round(c + n))); });
}
await sharp(px, { raw: { width: L, height: H, channels: 3 } }).webp({ quality: 88, effort: 6 }).toFile(O + 'carte-fond.webp');
const svg = (l, h, c) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${l * 3}" height="${h * 3}" viewBox="0 0 ${l} ${h}">${c}</svg>`);
await sharp(svg(8, 8, '<defs><linearGradient id="a"><stop offset="0" stop-color="#2b0711"/><stop offset=".3" stop-color="#7d1631"/><stop offset=".55" stop-color="#a3203f"/><stop offset="1" stop-color="#3d0a18"/></linearGradient></defs><rect width="8" height="8" fill="url(#a)"/>')).webp({ lossless: true }).toFile(O + 'carte-rideau.webp');
await sharp(svg(24, 13, '<defs><linearGradient id="a" x2="0" y2="1"><stop offset="0" stop-color="#5c0f24"/><stop offset="1" stop-color="#a3203f"/></linearGradient></defs><path d="M0 0H24V1A12 10.5 0 0 1 0 1Z" fill="url(#a)" stroke="#e9b949" stroke-width="1.1"/><path d="M0 0H24" stroke="#5c0f24" stroke-width="2"/>')).webp({ lossless: true }).toFile(O + 'carte-feston.webp');
for (const n of ['fond', 'rideau', 'feston']) console.log(n, statSync(`${O}carte-${n}.webp`).size, 'octets');
