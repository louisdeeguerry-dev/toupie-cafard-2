// Ouverture des boîtes EN 3D : vue plongeante inclinée sur une table, 1 ou 5 boîtes ouvertes ENSEMBLE.
// Chaque clic ouvre un peu plus : 1 le ruban saute, 2 la boîte tremble et la lumière de la rareté filtre, 3 elle s'agite,
// 4 suspense (selon la rareté) puis éclat : la VRAIE pièce 3D jaillit en tournant. Ensuite, le récapitulatif des lots.
import * as THREE from 'three';
import { SKINS, FAMILLES, habillerSkin } from './skins.js';
import { BUREAUX } from './data/bureaux.js';
import { modeleDetaille } from './topMesh.js';
import { sansVernis } from './compat.js';
import { vitrine } from './scene.js';
import { texture } from './magasin3d.js';
import { creerPieceToupie } from './topMesh.js';
import { creerPieceLanceur } from './lanceurMesh.js';
import { RARETES, tirerBoite, GARANTIE_LEGENDAIRE, PIECE, CHANCE_BUREAU, NIVEAU_PIECE_MAX, nivMaxPiece } from './data/pieces.js';

export const POSITION_OUVERTURE = new THREE.Vector3(-1.6, 0, 0.2);
const scene = new THREE.Group();
scene.position.copy(POSITION_OUVERTURE);
scene.visible = false;
vitrine.add(scene);
// Table et lumière
const table = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.04, 48), new THREE.MeshStandardMaterial({ color: 0x3a2a4f, roughness: 0.5, metalness: 0.2 }));
table.position.y = -0.02; table.receiveShadow = true; scene.add(table);
const spot = new THREE.SpotLight(0xfff1dc, 2.2, 1.6, 0.7, 0.6); spot.position.set(0, 0.9, 0.3); spot.target = table; scene.add(spot);

const PRODUIT_BOITE = { pieces: 1, prix: '' };
const etat = { boites: [], etape: 0, t: 0, actif: false };

// 6/12 (refonte) : la boîte est un vrai jouet de collection — bandeau holographique, arêtes néon qui changent de couleur,
// ruban de satin noué (c'est lui le « scellé »), gros « ? » lumineux sur le couvercle. Pendant l'attente, la lumière de la
// rareté FILTRE par les joints du couvercle et les coins avant l'éclat.
const RANG = { commune: 0, rare: 1, epique: 2, legendaire: 3, mythique: 4 };
const additif = (color, opacity = 0) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
function creerBoite(lot) {
  const L = 0.09, H = 0.11, P = 0.06;
  const g = new THREE.Group(), corps = new THREE.Group(); g.add(corps); // corps : ce qui tremble
  const face = new THREE.MeshStandardMaterial({ map: texture({ pieces: 1, prix: '?' }, 256, Math.round(256 * H / L), 'face'), roughness: 0.4 });
  const cote = new THREE.MeshStandardMaterial({ map: texture(PRODUIT_BOITE, 128, 256, 'cote'), roughness: 0.4 });
  const dessous = new THREE.MeshStandardMaterial({ color: 0x1b1464 });
  const ep = 0.003;
  const paroi = (w, h, d, x, y, z, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; corps.add(m); return m; };
  paroi(L, H, ep, 0, H / 2, P / 2, face);                // avant (illustrée)
  paroi(L, H, ep, 0, H / 2, -P / 2, face);               // arrière (illustrée aussi)
  paroi(ep, H, P, -L / 2, H / 2, 0, cote);               // gauche
  paroi(ep, H, P, L / 2, H / 2, 0, cote);                // droite
  paroi(L, ep, P, 0, ep / 2, 0, dessous);                // fond
  const ferrures = modeleDetaille('boite-ferrures', dessous, 0); // coins rivetés, charnières, fermoir (Blender)
  if (ferrures) { ferrures.traverse(o => { o.castShadow = true; }); corps.add(ferrures); }
  // Bandeau holographique en bas (irisé) et arêtes néon
  const holo = sansVernis(new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: 0.18, iridescence: 1, iridescenceIOR: 1.8, iridescenceThicknessRange: [200, 900], clearcoat: 1 }));
  for (const [w, d, x, z] of [[L + 0.002, 0.001, 0, P / 2 + 0.002], [L + 0.002, 0.001, 0, -P / 2 - 0.002], [0.001, P + 0.002, L / 2 + 0.002, 0], [0.001, P + 0.002, -L / 2 - 0.002, 0]]) paroi(w, 0.014, d, x, 0.016, z, holo);
  const neon = new THREE.MeshBasicMaterial({ color: 0xff2bd6 });
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) paroi(0.0026, H - 0.004, 0.0026, x * (L / 2 + 0.0004), H / 2, z * (P / 2 + 0.0004), neon);
  // Couvercle à charnière (arête arrière) avec un gros « ? » lumineux
  const charniere = new THREE.Group(); charniere.position.set(0, H, -P / 2); corps.add(charniere);
  const couvercle = new THREE.Mesh(new THREE.BoxGeometry(L + 0.006, 0.006, P + 0.006),
    [cote, cote, new THREE.MeshStandardMaterial({ map: texture(PRODUIT_BOITE, 256, 180, 'dessus'), roughness: 0.35 }), dessous, cote, cote]);
  couvercle.position.set(0, 0.003, P / 2); couvercle.castShadow = true; charniere.add(couvercle);
  const qm = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.05), new THREE.MeshBasicMaterial({ map: textureQuestion(), transparent: true, depthWrite: false }));
  qm.rotation.x = -Math.PI / 2; qm.position.set(0, 0.0064, P / 2); charniere.add(qm);
  // Ruban de satin noué (le scellé). 6/12 (Louis : « le ruban saute, c'est moche ») : il SE DÉNOUE au 1er clic —
  // on tire un pan, les boucles du nœud se défont, puis les 4 bras du ruban glissent du couvercle et retombent à plat sur la table.
  // Chaque bras : charnière au pied de la boîte (B, il tombe vers l'extérieur) portant le brin vertical, et au sommet
  // une seconde charnière (A, sur l'arête du couvercle) portant le brin du dessus, qui se déplie dans le prolongement.
  const satin = new THREE.MeshPhysicalMaterial({ color: 0xffd23f, roughness: 0.35, metalness: 0.1, sheen: 1, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.3, transparent: true });
  const LR = 0.012, ER = 0.0016, bras = [];
  for (const [ang, e, dy] of [[0, L / 2, 0], [Math.PI, L / 2, 0], [Math.PI / 2, P / 2, 0.0008], [-Math.PI / 2, P / 2, 0.0008]]) {
    const dir = new THREE.Group(); dir.rotation.y = -ang; corps.add(dir); // +x local = vers l'extérieur
    const B = new THREE.Group(); B.position.set(e + 0.0025, 0.001, 0); dir.add(B);
    const cote = new THREE.Mesh(new THREE.BoxGeometry(ER, H + 0.0058 + dy, LR), satin); cote.position.y = (H + 0.0058 + dy) / 2; B.add(cote);
    const A = new THREE.Group(); A.position.y = H + 0.0058 + dy; B.add(A);
    const dessus = new THREE.Mesh(new THREE.BoxGeometry(e + 0.0025, ER, LR), satin); dessus.position.x = -(e + 0.0025) / 2; A.add(dessus);
    bras.push({ A, B, delai: bras.length * 0.06 });
  }
  const noeud = new THREE.Group(); noeud.position.y = H + 0.0078; corps.add(noeud);
  const boucles = [-1, 1].map(s => { const b = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0035, 8, 20), satin); b.scale.set(1, 0.55, 1); b.position.set(s * 0.011, 0.0042, 0); b.rotation.set(0, 0, s * 0.35); noeud.add(b); return b; });
  const pans = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(0, 0.003, 0); p.rotation.set(0, s * 0.5, 0); noeud.add(p);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.009, ER, 0.022), satin); m.position.set(0, 0, 0.011); m.rotation.x = -0.35; p.add(m); return p; });
  const coeurNoeud = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 12, 8), satin); coeurNoeud.position.set(0, 0.0032, 0); noeud.add(coeurNoeud);
  const ruban = { noeud, boucles, pans, coeurNoeud, bras, satin, t: -1 };
  // Lumière de la rareté : fuites par les joints du couvercle et les coins, rayons au-dessus, lampe intérieure
  const r = RARETES[lot.rarete] || RARETES.commune, coul = new THREE.Color(r.couleur), rang = RANG[lot.rarete] ?? 0;
  const fuite = additif(coul), fuites = new THREE.Group(); corps.add(fuites);
  for (const [w, d, x, z] of [[L, 0.0005, 0, P / 2 + 0.001], [L, 0.0005, 0, -P / 2 - 0.001], [0.0005, P, L / 2 + 0.001, 0], [0.0005, P, -L / 2 - 0.001, 0]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.0045, d), fuite); m.position.set(x, H - 0.001, z); fuites.add(m); }
  for (const [x, z] of [[1, 1], [-1, 1]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.0022, H * 0.45), fuite); m.position.set(x * L * 0.28, H * 0.7, P / 2 + 0.0022); m.rotation.z = x * 0.08; fuites.add(m); } // fissures sur la face
  const rayons = new THREE.Sprite(new THREE.SpriteMaterial({ map: textureRayons(), color: coul, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  rayons.scale.setScalar(0.22); rayons.position.set(0, H + 0.02, 0); g.add(rayons);
  const lumiere = new THREE.PointLight(coul, 0, 0.6); lumiere.position.set(0, H * 0.8, 0); g.add(lumiere);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: textureHalo(), color: coul, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.scale.setScalar(0.12); halo.position.set(0, H + 0.03, 0); g.add(halo);
  // La pièce, cachée au fond de la boîte
  const piece = modeleLot(lot, coul);
  piece.position.set(0, H * 0.35, 0); piece.visible = false; g.add(piece);
  return { g, corps, charniere, ruban, neon, fuite, rayons, lumiere, halo, piece, H, lot, coul, rang, echelle: piece.scale.x, sortie: 0, attente: 0.35 + 0.45 * rang, eclate: false };
}
function canevas(n, f) { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
let texQ = null, texR = null;
const textureQuestion = () => texQ ||= canevas(128, (x, n) => {
  x.font = '900 104px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.shadowColor = '#00e5ff'; x.shadowBlur = 18; x.lineWidth = 10; x.strokeStyle = '#3a0ca3'; x.strokeText('?', n / 2, n / 2 + 6);
  x.fillStyle = '#ffe066'; x.fillText('?', n / 2, n / 2 + 6); });
const textureRayons = () => texR ||= canevas(256, (x, n) => {
  const c = n / 2; x.translate(c, c);
  for (let i = 0; i < 16; i++) { x.rotate(Math.PI * 2 / 16); const d = x.createLinearGradient(0, 0, 0, -c); d.addColorStop(0, 'rgba(255,255,255,.9)'); d.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = d; x.beginPath(); x.moveTo(0, 0); x.lineTo(-c * (i % 2 ? 0.07 : 0.12), -c); x.lineTo(c * (i % 2 ? 0.07 : 0.12), -c); x.fill(); } });
let texHalo = null;
function textureHalo() {
  if (texHalo) return texHalo;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), d = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(0.3, 'rgba(255,255,255,.5)'); d.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = d; x.fillRect(0, 0, 128, 128);
  return (texHalo = new THREE.CanvasTexture(c));
}
// Le vrai modèle 3D du lot (pièce de toupie ou de lanceur) ; terrain et coffre : un objet simple qui les évoque
function modeleLot(lot, coul) {
  let m;
  if (lot.type === 'skin') { const p = lot.piece; m = p.slot === 'engrenage' || p.slot === 'ressort' ? creerPieceLanceur(p.id) : creerPieceToupie(p.id, 1, lot.famille); if (p.slot === 'engrenage' || p.slot === 'ressort') habillerSkin(m, p.id, p.couleur, lot.famille); }
  else if (lot.type === 'bureau') { m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.01, 0.05), new THREE.MeshStandardMaterial({ color: 0xff5ad6, roughness: 0.4, emissive: 0x5a1a4a, emissiveIntensity: 0.5 })); }
  else if (lot.type === 'piece') m = lot.piece.slot === 'engrenage' || lot.piece.slot === 'ressort' ? creerPieceLanceur(lot.piece.id) : creerPieceToupie(lot.piece.id);
  else if (lot.type === 'terrain') { m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.008, 40), new THREE.MeshStandardMaterial({ color: 0xd9a35b, roughness: 0.5 })); const bord = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.005, 8, 40), new THREE.MeshStandardMaterial({ color: coul, emissive: coul, emissiveIntensity: 0.6 })); bord.rotation.x = Math.PI / 2; m.add(bord); }
  else { m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.04), new THREE.MeshStandardMaterial({ color: 0xffc531, metalness: 0.9, roughness: 0.25, emissive: 0x6b4a00, emissiveIntensity: 0.4 })); }
  // Mise à l'échelle : la pièce tient dans ~6 cm
  const b = new THREE.Box3().setFromObject(m), t = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
  m.position.sub(c);
  const g = new THREE.Group(); g.add(m); g.scale.setScalar(0.06 / Math.max(t.x, t.y, t.z, 0.001));
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// Tire les lots (sauvegarde mise à jour) et installe les boîtes sur la table
export function demarrerOuverture(save, n) {
  window.__fil?.(`ouverture de ${n} boîte(s)`);
  for (const b of etat.boites) b.g.removeFromParent();
  etat.boites = [];
  const lots = [];
  for (let i = 0; i < n && save.boites > 0; i++) {
    save.boites--;
    // Bureau mythique : très rare (CHANCE_BUREAU), parmi ceux qu'on n'a pas encore
    const sansBureau = BUREAUX.filter(b => !(save.bureaux ||= ['bois']).includes(b.id));
    if (sansBureau.length && Math.random() < CHANCE_BUREAU) {
      const bureau = sansBureau[Math.floor(Math.random() * sansBureau.length)];
      save.bureaux.push(bureau.id); lots.push({ type: 'bureau', bureau, rarete: 'mythique' }); continue;
    }
    let lot = tirerBoite(save.terrains, { garantie: save.boitesSansLegendaire >= GARANTIE_LEGENDAIRE - 1 });
    // Skin (Louis, 29/11) : un DOUBLON d'une pièce déjà au niveau 5 (5 exemplaires) devient un skin aléatoire de cette pièce
    if (lot.type === 'piece' && (save.collection[lot.piece.id] || 0) >= nivMaxPiece(lot.piece) && SKINS[lot.piece.id]) {
      const id = lot.piece.id, a = ((save.skins ||= {})[id] ||= []), libres = Object.keys(FAMILLES).filter(f => !a.includes(f));
      if (libres.length) {
        const famille = libres[Math.floor(Math.random() * libres.length)];
        a.push(famille); (save.skinsChoisis ||= {})[id] ??= famille; // porté tout de suite s'il n'en portait aucun
        save.boitesSansLegendaire = lot.rarete === 'legendaire' ? 0 : save.boitesSansLegendaire + 1;
        lots.push({ type: 'skin', piece: lot.piece, famille, rarete: 'mythique' }); continue;
      }
    }
    save.boitesSansLegendaire = lot.rarete === 'legendaire' ? 0 : save.boitesSansLegendaire + 1;
    if (lot.type === 'piece') { lot.neuve = !save.collection[lot.piece.id]; save.collection[lot.piece.id] = (save.collection[lot.piece.id] || 0) + 1; lot.exemplaires = save.collection[lot.piece.id]; }
    if (lot.type === 'terrain') save.terrains.push(lot.terrain.id);
    if (lot.type === 'coffre') save.ecrous += lot.coffre.ecrous;
    lots.push(lot);
  }
  lots.forEach((lot, i) => {
    const b = creerBoite(lot), k = lots.length, a = k === 1 ? 0 : (i / (k - 1) - 0.5);
    b.g.position.set(a * 0.42, 0, Math.abs(a) * 0.12 - 0.03); // en arc de cercle, face à la caméra
    b.g.rotation.y = -a * 0.6;
    scene.add(b.g);
    etat.boites.push(b);
  });
  Object.assign(etat, { etape: 0, t: 0, actif: true });
  scene.visible = true;
  return lots;
}
// Un clic : toutes les boîtes s'ouvrent un peu plus. Renvoie l'étape atteinte (4 = révélation lancée)
// 1 : le ruban saute ; 2 : la boîte tremble, le couvercle se soulève et la lumière de la rareté filtre ; 3 : elle s'agite,
// les rayons percent ; 4 : SUSPENSE (plus long et plus intense selon la rareté : les meilleures boîtes s'ouvrent en dernier),
// puis l'ÉCLAT : couvercle arraché, flash, onde de choc, gerbe de particules, colonne de lumière (épique et plus), la pièce monte.
let surEclat = null, surFin = null;
export const definirEclat = f => { surEclat = f; };
export const definirFin = f => { surFin = f; }; // appelé une fois, quand toutes les pièces sont sorties (temps du jeu, pas une minuterie)
export function cliquerOuverture() {
  if (!etat.actif || etat.etape >= 4) return etat.etape;
  etat.etape++; etat.secousse = 1;
  if (etat.etape === 1) for (const b of etat.boites) b.ruban.t = 0; // le ruban se dénoue
  if (etat.etape === 4) { etat.t4 = 0; etat.fini = false; }
  return etat.etape;
}
// Une fois sorties, on fait pivoter les pièces en glissant (toutes ensemble)
export function tournerPieces(dx, dy) {
  if (etat.etape < 4) return;
  etat.manuel = 2.5; // la rotation automatique se met en pause un instant
  for (const b of etat.boites) { b.piece.rotation.y += dx * 0.012; b.piece.rotation.x = Math.max(-1.2, Math.min(1.2, b.piece.rotation.x + dy * 0.012)); }
}
export function finirOuverture() { etat.actif = false; scene.visible = false; for (const b of etat.boites) b.g.removeFromParent(); etat.boites = []; viderEffets(); }

// ---- Effets d'éclat (particules, flash, onde, colonne) : chacun vit puis se détruit
const effets = [];
function viderEffets() { for (const e of effets.splice(0)) { e.o.removeFromParent(); e.o.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); } }
function effet(o, duree, maj) { scene.add(o); effets.push({ o, duree, t: 0, maj }); return o; }
function eclat(b) {
  b.eclate = true; b.piece.visible = true;
  const p = b.g.position, rang = b.rang, H = b.H, coul = b.coul;
  // flash
  const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: textureHalo(), color: coul.clone().lerp(new THREE.Color(0xffffff), 0.5), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  flash.position.set(p.x, H + 0.04, p.z);
  effet(flash, 0.55, (o, k) => { o.scale.setScalar(0.08 + k * (0.35 + 0.12 * rang)); o.material.opacity = (1 - k) ** 2; });
  // onde de choc sur la table
  const onde = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 48), additif(coul, 1)); onde.rotation.x = -Math.PI / 2; onde.position.set(p.x, 0.002, p.z);
  effet(onde, 0.7, (o, k) => { o.scale.setScalar(0.03 + k * (0.18 + 0.05 * rang)); o.material.opacity = (1 - k) * 0.9; });
  if (rang >= 2) { const onde2 = onde.clone(); onde2.material = additif(0xffffff, 1); effet(onde2, 0.9, (o, k) => { const kk = Math.max(0, k - 0.15) / 0.85; o.scale.setScalar(0.02 + kk * (0.25 + 0.05 * rang)); o.material.opacity = (1 - kk) * 0.6; }); }
  // gerbe de particules (plus nombreuse et plus haute selon la rareté ; arc-en-ciel pour les mythiques)
  const n = [26, 44, 80, 130, 180][rang], pos = new Float32Array(n * 3), col = new Float32Array(n * 3), vit = [];
  const tons = rang === 4 ? [0xff4fd8, 0x00e5ff, 0xffe066, 0x7cff6b, 0xff7b00] : [coul.getHex(), 0xffffff, rang >= 3 ? 0xffe066 : coul.getHex()];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, f = 0.15 + Math.random() * (0.35 + 0.1 * rang), c = new THREE.Color(tons[i % tons.length]);
    pos.set([p.x, H + 0.01, p.z], i * 3); col.set([c.r, c.g, c.b], i * 3);
    vit.push(new THREE.Vector3(Math.cos(a) * f * 0.45, 0.35 + Math.random() * (0.5 + 0.12 * rang), Math.sin(a) * f * 0.45));
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.012 + 0.002 * rang, map: textureHalo(), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  let dernier = 0;
  effet(pts, 1.6 + 0.2 * rang, (o, k, dt) => { const a = o.geometry.attributes.position;
    for (let i = 0; i < n; i++) { vit[i].y -= dt * 0.9; vit[i].multiplyScalar(1 - dt * 0.8); a.setXYZ(i, a.getX(i) + vit[i].x * dt, Math.max(0.003, a.getY(i) + vit[i].y * dt), a.getZ(i) + vit[i].z * dt); }
    a.needsUpdate = true; o.material.opacity = 1 - k ** 3; dernier = k; });
  // colonne de lumière (épique et plus), plus large et plus longue pour les légendaires et mythiques
  if (rang >= 2) {
    const col2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02 + 0.008 * rang, 0.035 + 0.01 * rang, 0.9, 24, 1, true), new THREE.MeshBasicMaterial({ map: textureColonne(), color: coul, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    col2.position.set(p.x, 0.45, p.z);
    effet(col2, 1.4 + 0.6 * rang, (o, k) => { o.material.opacity = Math.min(1, k * 8) * (1 - k) * 0.5; o.scale.set(1 + k * 0.4, 0.3 + Math.min(1, k * 4) * 0.7, 1 + k * 0.4); o.rotation.y += 0.02; });
  }
  surEclat?.(rang, b);
}
let texC = null;
const textureColonne = () => texC ||= canevas(64, (x, n) => { const d = x.createLinearGradient(0, n, 0, 0); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(0.5, 'rgba(255,255,255,.35)'); d.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = d; x.fillRect(0, 0, n, n); });

// Le ruban se dénoue : 0–0,45 s on tire un pan (il file), les boucles se resserrent et disparaissent dans le nœud ;
// 0,35–1,25 s chaque bras se déplie (A) en tombant vers l'extérieur (B, accéléré comme une chute) et finit à plat sur la table
const lisse = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
function denouer(r, dt) {
  if (r.t > 2) return;
  r.t += dt; const t = r.t, k = lisse(t / 0.45);
  r.pans[0].position.x = -0.03 * k; r.pans[0].position.y = 0.003 + 0.012 * Math.sin(Math.PI * k); r.pans[0].rotation.y = -0.5 - 1.2 * k; // le pan qu'on tire
  r.pans[1].scale.setScalar(Math.max(0.001, 1 - k)); r.pans[0].scale.setScalar(Math.max(0.001, 1 - lisse((t - 0.3) / 0.2)));
  r.boucles.forEach((b, i) => { b.scale.set(Math.max(0.001, 1 - k), 0.55 * Math.max(0.001, 1 - k), 1); b.position.x = (i ? 1 : -1) * 0.011 * (1 - k); b.rotation.z = (i ? 1 : -1) * (0.35 + 2 * k); });
  r.coeurNoeud.scale.setScalar(Math.max(0.001, 1 - lisse((t - 0.25) / 0.2)));
  for (const b of r.bras) { const u = Math.max(0, Math.min(1, (t - 0.35 - b.delai) / 0.85));
    b.A.rotation.z = -Math.PI / 2 * lisse(u * 1.4); // le brin du dessus se déplie dans le prolongement
    b.B.rotation.z = -(Math.PI / 2 - 0.03) * u * u; } // le bras tombe (accélère) et se pose à plat
  r.satin.opacity = 1 - lisse((t - 1.35) / 0.5); // une fois posé, il s'efface (sinon il traverserait les boîtes voisines)
  if (t > 1.9) for (const b of r.bras) b.B.visible = false;
}
// Angle du couvercle à chaque étape : il ne fait que se soulever (le suspense), il s'ouvre à l'éclat
const ANGLE = [0, 0, -0.1, -0.2, -0.24];
const LUEUR = [0, 0, 0.35, 0.7, 1]; // fuites de lumière par étape
export function majOuverture(dt, t) {
  if (!scene.visible) return;
  const k = 1 - Math.exp(-7 * dt);
  etat.secousse = Math.max(0, (etat.secousse || 0) - dt * 3);
  etat.manuel = Math.max(0, (etat.manuel || 0) - dt);
  if (etat.etape === 4) etat.t4 += dt;
  for (const [i, b] of etat.boites.entries()) {
    b.neon.color.setHSL((t * 0.25 + i * 0.13) % 1, 1, 0.6); // arêtes néon qui défilent
    // le ruban saute au 1er clic
    if (b.ruban.t >= 0) denouer(b.ruban, dt);
    const suspense = etat.etape === 4 && !b.eclate ? Math.min(1, etat.t4 / b.attente) : 0; // 0 → 1 pendant l'attente
    // tremblement : petit en attente, plus fort à chaque étape, violent juste avant l'éclat (et selon la rareté)
    const amp = etat.etape < 2 ? 0.035 * etat.secousse : b.eclate ? 0 : (etat.etape === 2 ? 0.012 : 0.022) * (1 + 0.25 * b.rang) + suspense * suspense * (0.05 + 0.012 * b.rang) + 0.03 * etat.secousse;
    b.corps.rotation.z = Math.sin(t * 47 + i * 3) * amp; b.corps.rotation.x = Math.sin(t * 39 + i) * amp * 0.6;
    b.corps.position.y = amp > 0.02 ? Math.abs(Math.sin(t * 23 + i)) * amp * 0.06 : 0;
    // couvercle : il se soulève et claque sur la boîte (cliquetis), puis s'arrache à l'éclat
    const cible = b.eclate ? -2.5 : ANGLE[etat.etape] - (etat.etape >= 2 ? Math.abs(Math.sin(t * (18 + 10 * suspense) + i)) * (0.04 + 0.12 * suspense) : 0);
    b.charniere.rotation.x += (cible - b.charniere.rotation.x) * (b.eclate ? 1 - Math.exp(-18 * dt) : k);
    // la lumière de la rareté filtre de plus en plus, puis inonde
    const lueur = b.eclate ? 0 : LUEUR[etat.etape] * (0.55 + 0.12 * b.rang) + suspense * 0.6;
    b.fuite.opacity += (Math.min(1, lueur) * (0.75 + 0.25 * Math.sin(t * 13 + i)) - b.fuite.opacity) * k;
    const ray = b.eclate ? 0.22 + 0.06 * b.rang : etat.etape >= 3 ? 0.15 + 0.35 * suspense : 0;
    b.rayons.material.opacity += (Math.min(0.55, ray) - b.rayons.material.opacity) * k;
    b.rayons.material.rotation += dt * (0.3 + 1.5 * suspense);
    b.rayons.scale.setScalar(0.15 + 0.07 * suspense + (b.eclate ? 0.03 + 0.03 * b.rang : 0));
    const lum = b.eclate ? 0.6 + 0.15 * b.rang : etat.etape >= 2 ? 0.15 * etat.etape + suspense * (0.6 + 0.2 * b.rang) : 0;
    b.lumiere.intensity += (lum - b.lumiere.intensity) * k;
    b.halo.material.opacity += ((b.eclate ? 0.32 : etat.etape >= 3 ? 0.1 + 0.3 * suspense : 0) - b.halo.material.opacity) * k;
    if (etat.etape === 4 && !b.eclate && etat.t4 >= b.attente) eclat(b);
    if (b.eclate) { // la pièce jaillit (léger dépassement), tourne vite puis ralentit
      b.sortie = Math.min(1, b.sortie + dt * 1.1);
      const s = b.sortie, e = 1 + 2.2 * (s - 1) ** 3 + 1.2 * (s - 1) ** 2; // ease-out avec rebond
      b.piece.position.y = b.H * 0.35 + e * 0.15;
      b.piece.scale.setScalar(b.echelle * (0.6 + 0.4 * Math.min(1, s * 1.6)));
      if (!(etat.manuel > 0)) b.piece.rotation.y += dt * (1.2 + 9 * (1 - s) ** 2);
      b.halo.position.y = b.rayons.position.y = b.piece.position.y; b.halo.scale.setScalar(0.13 + 0.02 * b.rang + Math.sin(t * 5) * 0.02);
    }
  }
  if (etat.etape === 4 && !etat.fini && etat.boites.every(b => b.sortie >= 1)) { etat.fini = true; surFin?.(); }
  for (let j = effets.length - 1; j >= 0; j--) { const e = effets[j]; e.t += dt; const kk = Math.min(1, e.t / e.duree); e.maj(e.o, kk, dt);
    if (kk >= 1) { effets.splice(j, 1); e.o.removeFromParent(); e.o.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); } }
}
// Caméra : vue plongeante inclinée sur la table
// 6/12 : en portrait (téléphone), la caméra recule pour garder les 5 boîtes et les pièces qui jaillissent,
// et la table remonte dans le haut de l'écran (le récapitulatif occupe le bas)
export const vueOuverture = () => {
  const f = Math.min(1.75, Math.max(1, 0.8 / (innerWidth / innerHeight))), portrait = f > 1;
  return { pos: POSITION_OUVERTURE.clone().add(new THREE.Vector3(0, 0.55 * f, 0.5 * f)), cible: POSITION_OUVERTURE.clone().add(new THREE.Vector3(0, portrait ? -0.1 * f : 0.06, portrait ? 0.08 : 0)) };
};
