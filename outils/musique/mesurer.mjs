// Mesure une musique (ce que l'oreille ressent, en chiffres). Usage : node outils/musique/mesurer.mjs fichier.mp3 [autre.mp3 …]   (ffmpeg requis)
// Volume LUFS, crête, part d'énergie au-dessus de 1/2/4 kHz, dureté des attaques, et raccord de boucle (fin du fichier → début).
import { spawnSync } from 'node:child_process';
const SR = 32000, db = x => 10 * Math.log10(x + 1e-20), r1 = x => +x.toFixed(1);
function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let l = 2; l <= n; l <<= 1) { const a = -2 * Math.PI / l; for (let k = 0; k < l / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k); for (let i = k; i < n; i += l) { const j = i + l / 2, x = re[j] * c - im[j] * s, y = re[j] * s + im[j] * c; re[j] = re[i] - x; im[j] = im[i] - y; re[i] += x; im[i] += y; } } } }
for (const f of process.argv.slice(2)) {
  const e = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], { maxBuffer: 1e9 }).stderr.toString(), lire = m => +(e.slice(e.lastIndexOf('Summary')).match(m) || [])[1];
  const b = spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1e9 }).stdout, x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3)));
  const N = 4096, P = new Float64Array(N / 2); for (let d = 0; d + N < x.length; d += N) { const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) re[i] = x[d + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N)); fft(re, im); for (let i = 1; i < N / 2; i++) P[i] += re[i] ** 2 + im[i] ** 2; }
  let tot = 0, cen = 0; P.forEach((p, i) => { tot += p; cen += p * i * SR / N; }); const part = h => { let s = 0; P.forEach((p, i) => { if (i * SR / N >= h) s += p; }); return r1(db(s / tot)); };
  const H = SR / 100, env = []; for (let d = 0; d + H < x.length; d += H) { let s = 0; for (let i = 0; i < H; i++) s += x[d + i] ** 2; env.push(db(s / H)); } // niveau toutes les 10 ms
  const lis = env.map((_, i) => db(env.slice(Math.max(0, i - 2), i + 3).reduce((a, v) => a + 10 ** (v / 10), 0) / 5)), med = [...lis].sort((a, c) => a - c)[lis.length >> 1];
  const monte = []; for (let i = 5; i < lis.length; i++) if (lis[i] > med - 6) monte.push(lis[i] - lis[i - 5]); monte.sort((a, c) => c - a); // hausse en 50 ms
  const S = env.map((_, i) => i % 50 ? null : db(env.slice(i, i + 100).reduce((a, v) => a + 10 ** (v / 10), 0) / 100)).filter(v => v !== null), moy = d => db(d.reduce((a, v) => a + 10 ** (v / 10), 0) / d.length);
  console.log(f, JSON.stringify({ duree_s: r1(x.length / SR), LUFS: lire(/I:\s+(-?[\d.]+) LUFS/), plage_LU: lire(/LRA:\s+([\d.]+) LU/), crete_dB: lire(/Peak:\s+(-?[\d.]+) dBFS/), centre_Hz: Math.round(cen / tot), 'sup1k_dB': part(1000), 'sup2k_dB': part(2000), 'sup4k_dB': part(4000),
    attaque_dB_50ms: { p1: r1(monte[monte.length / 100 | 0]), max: r1(monte[0]) }, attaques_par_s: r1(monte.filter(v => v > 4).length / 5 / (x.length / SR) * 10) / 10,
    raccord: { niveau_median: r1(med), derniere_s: r1(moy(env.slice(-100))), premiere_s: r1(moy(env.slice(0, 100))), creux_ailleurs: r1(Math.min(...S.slice(12, -14))), sous_mediane_20dB_s: r1(lis.filter(v => v < med - 20).length / 100) } }));
}
