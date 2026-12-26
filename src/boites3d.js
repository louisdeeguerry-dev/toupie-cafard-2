// Les deux coffrets de la boutique (petit paquet, gros carton), en pièces séparées et montées sur leurs vrais axes (outils/blender/boites.py).
// Fermé, sur le comptoir : deux dessins (métal, images). Articulé, dans la niche : ce qui cède à chaque clic bouge pour de vrai.
import * as THREE from 'three';
import { PRODUITS, texture } from './magasin3d.js';

export const COTES = { paquet: { n: 'p', L: 0.115, H: 0.150, P: 0.070, k: 1 }, carton: { n: 'c', L: 0.182, H: 0.200, P: 0.104, k: 1.35 } };
export const PAS_VIS = 0.005; // la toupie-vis monte de 5 mm par tour
const toile = (l, h, f) => { const c = document.createElement('canvas'); c.width = l; c.height = h; f(c.getContext('2d')); return c; };
export function reunir(liste, attributs = ['position', 'normal', 'color']) { // [géométrie, matrice] → une seule géométrie
  const out = {}, ind = []; let o = 0; for (const a of attributs) out[a] = [];
  const v = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (const [g, m] of liste) { nm.getNormalMatrix(m); const n = g.attributes.position.count;
    for (const a of attributs) { const q = g.attributes[a]; for (let i = 0; i < n; i++) { if (a === 'position') v.fromBufferAttribute(q, i).applyMatrix4(m); else if (a === 'normal') v.fromBufferAttribute(q, i).applyMatrix3(nm).normalize(); else if (a === 'uv') { out.uv.push(q.getX(i), q.getY(i)); continue; } else { out[a].push(q.getX(i), q.getY(i), q.getZ(i)); continue; } out[a].push(v.x, v.y, v.z); } }
    for (const i of g.index.array) ind.push(i + o); o += n; }
  const g = new THREE.BufferGeometry(); for (const a of attributs) g.setAttribute(a, new THREE.Float32BufferAttribute(out[a], a === 'uv' ? 2 : 3)); g.setIndex(ind); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
// Images : face et côté dans une seule toile, dessinées d'avance par outils/emballages.mjs (assets/boutique/emballage-*.webp) : les dessiner au
// chargement retenait l'image jusqu'à 180 ms au format téléphone. Si un prix change, on revient au dessin en direct jusqu'à la prochaine cuisson.
export const PRIX_CUITS = { paquet: 100, carton: 450 };
// stock : une boîte du stock n'annonce ni prix ni nombre (le nombre réel est écrit à l'écran)
export const partFace = id => { const { L, P } = COTES[id], l = 512; return l / (l + Math.max(64, Math.round(l * P / L))); };
export async function dessinerImage(id, taille, stock, souffle) {
  const { L, H, P } = COTES[id], pr = PRODUITS[id], h = Math.round(taille * H / L), lc = Math.max(64, Math.round(taille * P / L));
  await souffle(); const f = texture(stock ? { ...pr, prix: '?' } : pr, taille, h, 'face').image; await souffle(); const c = texture(pr, lc, h, 'cote').image; await souffle();
  const im = toile(taille + lc, h, g => { g.drawImage(f, 0, 0); g.drawImage(c, taille, 0);
    if (stock) { g.textAlign = 'center'; g.textBaseline = 'middle'; const plaque = (x, y, l, e, ang) => { g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = '#ffd23f'; g.beginPath(); g.roundRect(-l / 2, -e / 2, l, e, e * 0.3); g.fill(); g.lineWidth = e * 0.08; g.strokeStyle = '#3a0ca3'; g.stroke(); g.fillStyle = '#3a0ca3'; let t = e * 0.6; do { g.font = `900 ${t}px sans-serif`; t -= 1; } while (g.measureText('BOÎTES MYSTÈRE').width > l * 0.9 && t > 8); g.fillText('BOÎTES MYSTÈRE', 0, 0); g.restore(); };
      plaque(taille / 2, h * 0.87, taille * 0.78, taille * 0.11, 0); plaque(taille + lc / 2, h / 2, h * 0.86, lc * 0.42, -Math.PI / 2); } });
  return im;
}
const I = new THREE.Matrix4(), T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);

// image(id, stock) → THREE.Texture
export async function creerCoffret(id, M, metal, image, souffle) {
  const c = COTES[id], { n, L, H, P, k } = c, G = q => M[`${n}-${q}`].geometry;
  const im = { t: await image(id, false), u: partFace(id) }, matImage = t => new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.12, roughness: 0.34, metalness: 0.05, envMapIntensity: 0.7 });
  const imageMat = matImage(im.t), marge = 0.0065 * k, lf = L - 2 * marge - 0.002, hf = H - 0.020, hc = H - 0.018, pc = P - 2 * marge;
  const plan = (l, h, u0, u1) => { const g = new THREE.PlaneGeometry(l, h), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), 1 - uv.getY(i)); return g; /* images non retournées */ };
  const gFace = plan(lf, hf, 0, im.u), gCote = plan(pc, hc, im.u, 1);
  // positions de montage, boîte fermée (origine : centre du fond ; +z vers le client)
  const pivotLoquet = H - 0.034 * k, axes = { porte: [0, 0.009, P / 2], couvercle: [0, H, 0], vis: [0, H + 0.0150, 0] };
  const mLoquet = s => T(s * (L / 2 + 0.001), pivotLoquet, 0).multiply(new THREE.Matrix4().makeRotationY(s > 0 ? 0 : Math.PI));
  const mFace = T(0, hf / 2 + 0.001, 0.0008), mCote = s => T(s * (L / 2 + 0.0006), H / 2, 0).multiply(new THREE.Matrix4().makeRotationY(s * Math.PI / 2));
  await souffle();
  const ferme = { metal: reunir([[G('base'), I], [G('porte'), T(...axes.porte)], [G('couvercle'), T(...axes.couvercle)], [G('vis'), T(...axes.vis)], [G('loquet'), mLoquet(1)], [G('loquet'), mLoquet(-1)], [G('anse'), mLoquet(1)], [G('anse'), mLoquet(-1)]]),
    image: reunir([[gFace, T(...axes.porte).multiply(mFace)], [gCote, mCote(1)], [gCote, mCote(-1)]], ['position', 'normal', 'uv']) };
  await souffle();
  // Version articulée
  const g = new THREE.Group(), corps = new THREE.Group(), pose = (geo, mat, xyz, parent = corps) => { const o = new THREE.Mesh(geo, mat); o.position.set(...xyz); parent.add(o); return o; }; g.add(corps); g.visible = false;
  pose(G('base'), metal, [0, 0, 0]); const cotes = pose(reunir([[gCote, mCote(1)], [gCote, mCote(-1)]], ['position', 'normal', 'uv']), imageMat, [0, 0, 0]);
  const porte = pose(G('porte'), metal, axes.porte), face = new THREE.Mesh(gFace.clone().applyMatrix4(mFace), imageMat); porte.add(face);
  const couvercle = pose(G('couvercle'), metal, axes.couvercle), vis = pose(G('vis'), metal, axes.vis), plateau = pose(G('plateau'), metal, [0, 0.012, 0]), ressort = pose(G('ressort'), metal, [0, 0.009, 0]);
  const loquets = [1, -1].map(s => { const a = new THREE.Group(); a.applyMatrix4(mLoquet(s)); corps.add(a); return { levier: pose(G('loquet'), metal, [0, 0, 0], a), anse: pose(G('anse'), metal, [0, 0, 0], a) }; });
  const sceau = creerSceau(L + 0.0092, P + 0.0092, H - 0.0045, k); corps.add(sceau.o);
  const o = { id, ...c, g, corps, porte, face, cotes, couvercle, vis, plateau, ressort, loquets, sceau, ferme, imageMat, axes, visH: axes.vis[1], stock: imageMat };
  if (id === 'carton') { o.stock = matImage(await image(id, true)); }
  return o;
}

// Le sceau : une bande dorée collée sur le joint du couvercle (avant et côtés). On la tire : elle s'enroule sur elle-même, puis tombe.
function creerSceau(L, P, y, k) {
  const N = 90, larg = 0.013 * k, tot = L + 2 * P, geo = new THREE.BufferGeometry(), pos = new Float32Array((N + 1) * 6), nor = new Float32Array((N + 1) * 6), ind = [], uv = [];
  for (let i = 0; i <= N; i++) { uv.push(i / N, 0, i / N, 1); if (i < N) { const a = 2 * i; ind.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(ind);
  const c = toile(1024, 48, g => { const d = g.createLinearGradient(0, 0, 0, 48); d.addColorStop(0, '#fff3b0'); d.addColorStop(0.5, '#ffc531'); d.addColorStop(1, '#d98a12'); g.fillStyle = d; g.fillRect(0, 0, 1024, 48); g.fillStyle = '#e8005a'; g.fillRect(0, 0, 60, 48); g.fillRect(0, 3, 1024, 3); g.fillRect(0, 42, 1024, 3); g.font = '900 26px sans-serif'; g.textBaseline = 'middle'; for (let x = 84; x < 1000; x += 236) g.fillText('★ TOUPIE ROYALE', x, 25); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const o = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.3, metalness: 0.45, envMapIntensity: 1.1 })); o.frustumCulled = false; o.position.y = y;
  const q = [0, 0, 0, 0, 0, 0]; // x, z, tangente, normale au point s (côté gauche, avant, côté droit)
  const point = s => { if (s < P) { q[0] = -L / 2; q[1] = -P / 2 + s; q[2] = 0; q[3] = 1; q[4] = -1; q[5] = 0; } else if ((s -= P) < L) { q[0] = -L / 2 + s; q[1] = P / 2; q[2] = 1; q[3] = 0; q[4] = 0; q[5] = 1; } else { s -= L; q[0] = L / 2; q[1] = P / 2 - s; q[2] = 0; q[3] = -1; q[4] = 1; q[5] = 0; } };
  let fait = -1;
  function tirer(a) { // a : 0 collée → 1 entièrement enroulée
    if (a === fait) return; fait = a; const s0 = a * tot;
    for (let i = 0; i <= N; i++) { const s = i / N * tot; let x, z, nx, nz;
      if (s >= s0) { point(s); x = q[0]; z = q[1]; nx = q[4]; nz = q[5]; }
      else { point(Math.min(s0, tot - 1e-6)); let l = s0 - s, r = 0.012 * k, an = 0; an = l / r; r = Math.max(0.004 * k, r - 0.00035 * an); an = l / ((0.012 * k + r) / 2); const S = Math.sin(an) * r, C = r * (1 - Math.cos(an)); x = q[0] - q[2] * S + q[4] * C; z = q[1] - q[3] * S + q[5] * C; nx = q[4] * Math.cos(an) + q[2] * Math.sin(an); nz = q[5] * Math.cos(an) + q[3] * Math.sin(an); }
      const j = 6 * i; pos[j] = pos[j + 3] = x; pos[j + 2] = pos[j + 5] = z; pos[j + 1] = -larg / 2; pos[j + 4] = larg / 2; nor[j] = nor[j + 3] = nx; nor[j + 2] = nor[j + 5] = nz; }
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
  }
  tirer(0); return { o, tirer, y };
}
