// Après boutique.py « cuire » : images de lumière (EXR → WebP 2048 et 1024) et modèle allégé (sommets quantifiés, lus d'office par GLTFLoader).
// node outils/blender/boutique-finition.mjs <dossier de sortie de boutique.py>      (sharp et gltf-transform : D:/Outils/Graphismes-Web)
import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process'; import { statSync } from 'node:fs'; import { pathToFileURL } from 'node:url';
const req = createRequire('D:/Outils/Graphismes-Web/'), sharp = req('sharp'), imp = n => import(pathToFileURL(req.resolve(n)).href);
const S = process.argv[2], O = new URL('../../assets/boutique/', import.meta.url).pathname.slice(1);
for (const n of ['magasin-mat', 'magasin-vernis']) {
  const brut = execFileSync('ffmpeg', ['-v', 'error', '-i', `${S}/${n}.exr`, '-f', 'rawvideo', '-pix_fmt', 'gbrpf32le', '-'], { maxBuffer: 1e9 }), f = new Float32Array(brut.buffer, brut.byteOffset, brut.length / 4), N = Math.sqrt(f.length / 3), px = Buffer.alloc(N * N * 3), enc = x => Math.round(255 * Math.min(1, Math.max(0, x))) /* Blender 5.3 range déjà ces EXR en sRGB (vérifié : moyenne lue par Blender et par ffmpeg) */;
  for (let i = 0; i < N * N; i++) { px[3 * i] = enc(f[2 * N * N + i]); px[3 * i + 1] = enc(f[i]); px[3 * i + 2] = enc(f[N * N + i]); } // plans dans l'ordre vert, bleu, rouge
  for (const [t, x] of [[2048, ''], [1024, '-1024']]) await sharp(px, { raw: { width: N, height: N, channels: 3 } }).resize(t, t, { kernel: 'lanczos3' }).webp({ quality: 84, effort: 6, smartSubsample: true }).toFile(`${O}${n}${x}.webp`);
}
const { NodeIO } = await imp('@gltf-transform/core'), { ALL_EXTENSIONS } = await imp('@gltf-transform/extensions'), F = await imp('@gltf-transform/functions');
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS), doc = await io.read(`${S}/boutique.glb`);
await doc.transform(F.dedup(), F.weld(), F.prune({ keepAttributes: true }), F.quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 14, quantizeColor: 8, quantizationVolume: 'mesh' }));
await io.write(`${O}boutique.glb`, doc);
for (const n of ['boutique.glb', 'magasin-mat.webp', 'magasin-vernis.webp', 'magasin-mat-1024.webp', 'magasin-vernis-1024.webp']) console.log(n, Math.round(statSync(O + n).size / 1024), 'Ko');
