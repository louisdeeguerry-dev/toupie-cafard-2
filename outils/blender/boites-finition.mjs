// Après boites.py : modèle allégé (sommets quantifiés). node outils/blender/boites-finition.mjs <dossier de sortie de boites.py>
import { createRequire } from 'node:module'; import { statSync } from 'node:fs'; import { pathToFileURL } from 'node:url';
const req = createRequire('D:/Outils/Graphismes-Web/'), imp = n => import(pathToFileURL(req.resolve(n)).href), O = new URL('../../assets/boutique/boites.glb', import.meta.url).pathname.slice(1);
const { NodeIO } = await imp('@gltf-transform/core'), { ALL_EXTENSIONS } = await imp('@gltf-transform/extensions'), F = await imp('@gltf-transform/functions');
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS), doc = await io.read(`${process.argv[2]}/boites.glb`);
await doc.transform(F.dedup(), F.weld(), F.prune({ keepAttributes: true }), F.quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeColor: 8, quantizationVolume: 'mesh' }));
await io.write(O, doc); console.log('boites.glb', Math.round(statSync(O).size / 1024), 'Ko');
