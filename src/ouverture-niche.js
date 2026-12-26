// L'ouverture des boîtes DANS la niche du magasin (maquette du 26/12/2026, étape 2 de la boutique). Mêmes fonctions que src/ouverture3d.js :
// main.js et atelier3d.js n'ont que leur ligne d'import à changer. Si le magasin 3D n'est pas prêt, l'ancienne ouverture prend le relais.
//
// Mécanique (règle 5) : 1. le sceau doré ferme le joint, on le tire et il s'enroule ; 2. les deux grenouillères se rabattent, le couvercle n'est plus
// plaqué et se soulève de quelques millimètres ; 3. la toupie du couvercle est une vis (pas de 5 mm) : elle tourne, sort, et danse sur sa douille ;
// 4. plus rien ne retient le ressort : il pousse le plateau, le couvercle saute, la porte (tenue par le couvercle) tombe, les lots sortent.
// Couleurs : lumière chaude et neutre aux clics 1 et 2 ; au 3e, la vraie couleur du meilleur lot tiré ; ensuite, chaque lot a la sienne.
// Clics : chaque clic compte tout de suite (la boîte réagit à l'instant). S'il en arrive pendant un mouvement, les étapes suivent dans l'ordre,
// plus vite. Pendant la sortie des lots, un clic fait sortir le suivant. Fluidité : les effets sont créés avec le magasin ; les modèles des lots
// sont montés et envoyés à la carte graphique pendant le vol de la boîte ; rien n'est créé après le premier clic.
import * as THREE from 'three';
import * as Ancienne from './ouverture3d.js';
import { tirerLots } from './tirage-boites.js';
import { habillerSkin } from './skins.js';
import * as Top from './topMesh.js';
import { creerPieceLanceur } from './lanceurMesh.js';
import { RARETES } from './data/pieces.js';
import { son, sfx } from './audio.js';
import { PAS_VIS } from './boites3d.js';
import { LEGER, NICHE, COUCHE, calme, Ressort, ajouterAPreparer, envoyer, souffle, boutique3dActive, etatBoutique3d, jouerScene, produitDe, dernierChoix, retenir } from './boutique3d.js';

const RANG = { commune: 0, rare: 1, epique: 2, legendaire: 3, mythique: 4 }, NEUTRE = new THREE.Color(0xffc887), TOURS = 5;
const DUREE = [0.85, 0.55, 0.5, 0.8]; // le vol, puis les trois premiers clics
const borne = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, doux = x => { x = borne(x); return x * x * (3 - 2 * x); }, sort = x => 1 - (1 - borne(x)) ** 3;
const dos = x => { x = borne(x) - 1; return 1 + 2.4 * x * x * x + 1.4 * x * x; }; // arrive avec un léger dépassement
let F = null, o = null, surEclat = null, surFin = null, surPasser = null, jeton = 0;

// ---------------------------------------------------------------- effets, créés une seule fois avec le magasin
const canevas = (l, h, f) => { const c = document.createElement('canvas'); c.width = l; c.height = h; f(c.getContext('2d'), l, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
ajouterAPreparer(async P => {
  Top.prechaufferMotifs?.(); // textures des pièces, dessinées à part (outils/motifs-prets.txt)
  const g = new THREE.Group(); g.position.set(NICHE.x, NICHE.y, NICHE.z); g.visible = false; P.g.add(g); await souffle();
  const rond = canevas(128, 128, (x, n) => { const d = x.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, '#fff'); d.addColorStop(0.3, 'rgba(255,255,255,.45)'); d.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = d; x.fillRect(0, 0, n, n); });
  const rais = canevas(256, 256, (x, n) => { const c = n / 2; x.translate(c, c); for (let i = 0; i < 14; i++) { x.rotate(Math.PI / 7); const d = x.createLinearGradient(0, 0, 0, -c); d.addColorStop(0, 'rgba(255,255,255,.8)'); d.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = d; const w = c * [0.13, 0.05, 0.09][i % 3]; x.beginPath(); x.moveTo(0, 0); x.lineTo(-w, -c); x.lineTo(w, -c); x.fill(); } x.globalCompositeOperation = 'destination-in'; const m = x.createRadialGradient(0, 0, 0, 0, 0, c); m.addColorStop(0, '#000'); m.addColorStop(0.45, 'rgba(0,0,0,.7)'); m.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = m; x.fillRect(-c, -c, n, n); });
  await souffle();
  const onde = canevas(128, 128, (x, n) => { const d = x.createRadialGradient(64, 64, 40, 64, 64, 64); d.addColorStop(0, 'rgba(255,255,255,0)'); d.addColorStop(0.75, '#fff'); d.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = d; x.fillRect(0, 0, n, n); });
  const voile = canevas(64, 128, (x, l, h) => { const d = x.createLinearGradient(0, h, 0, 0); d.addColorStop(0, '#fff'); d.addColorStop(0.35, 'rgba(255,255,255,.4)'); d.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = d; x.fillRect(0, 0, l, h); x.globalCompositeOperation = 'destination-in'; const e = x.createLinearGradient(0, 0, l, 0); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(0.25, '#000'); e.addColorStop(0.75, '#000'); e.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = e; x.fillRect(0, 0, l, h); });
  const lum = (map, l, h, ordre = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); m.visible = false; m.renderOrder = ordre; g.add(m); return m; };
  const halo = lum(rond, 1, 1), rayons = lum(rais, 1, 1, 1), choc = lum(onde, 1, 1, 3), eclair = lum(rond, 1, 1, 4), colonne = [lum(voile, 1, 1, 2), lum(voile, 1, 1, 2)]; colonne[1].rotation.y = Math.PI / 2;
  const fuites = [0, 1, 2].map(() => lum(voile, 1, 1, 2)), nimbes = [0, 1, 2, 3, 4].map(() => lum(rond, 0.15, 0.15, 1));
  // Étincelles et confettis : deux réserves fixes, on réutilise toujours les plus anciens
  const N = LEGER ? 90 : 200, NC = LEGER ? 36 : 80, geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3).fill(-9), 3).setUsage(THREE.DynamicDrawUsage)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage));
  const points = new THREE.Points(geo, new THREE.PointsMaterial({ map: rond, size: 0.009, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); points.frustumCulled = false; points.renderOrder = 3; g.add(points);
  const conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.006, 0.010), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.4, metalness: 0.3 }), NC); conf.frustumCulled = false; conf.visible = false; conf.instanceMatrix.setUsage(THREE.DynamicDrawUsage); const C = new THREE.Color(), teintes = [0xffd23f, 0xff7b00, 0xe8005a, 0x9b4dff, 0x00c8ff]; for (let i = 0; i < NC; i++) conf.setColorAt(i, C.set(teintes[i % 5])); g.add(conf);
  const lampe = new THREE.PointLight(0xffffff, 0, 0.9, 1.6); P.g.add(lampe); // toujours visible, à zéro : une lampe qui apparaît ferait recompiler toutes les matières (900 ms)
  F = { g, halo, rayons, choc, eclair, colonne, fuites, nimbes, points, conf, lampe, N, NC, ip: 0, ic: 0, p: Array.from({ length: N }, () => ({ v: 0, d: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0, g: 0, b: 0 })), c: Array.from({ length: NC }, () => ({ v: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, a: 0, w: 0 })), vifs: false, vifsC: false, tChoc: 9, tEclair: 9, tColonne: 9, force: 1 };
});
const eteindre = () => { for (const m of [F.halo, F.rayons, F.choc, F.eclair, ...F.colonne, ...F.fuites, ...F.nimbes, F.conf]) m.visible = false; F.lampe.intensity = 0; F.tChoc = F.tEclair = F.tColonne = 9; for (const p of F.p) p.v = 0; for (const c of F.c) c.v = 0; F.vifs = true; F.vifsC = false; };
const regler = (m, c, a) => { m.visible = a > 0.004; if (m.visible) { m.material.opacity = Math.min(1, a); m.material.color.copy(c).multiplyScalar(Math.max(1, a)); } };
function etincelles(n, x, y, z, dx, dz, vit, haut, c) { if (calme.matches) return; if (LEGER) n = Math.ceil(n * 0.5);
  for (let i = 0; i < n; i++) { const p = F.p[F.ip = (F.ip + 1) % F.N], a = Math.random() * 6.283, v = vit * (0.35 + 0.65 * Math.random()); p.x = x + (Math.random() - 0.5) * dx; p.y = y; p.z = z + (Math.random() - 0.5) * dz; p.vx = Math.cos(a) * v; p.vz = Math.abs(Math.sin(a)) * v * 0.8; p.vy = haut * (0.4 + 0.6 * Math.random()); p.v = p.d = 0.45 + Math.random() * 0.55; p.r = c.r; p.g = c.g; p.b = c.b; } F.vifs = true; }
function confettis(n) { if (calme.matches) return; if (LEGER) n = Math.ceil(n * 0.5); for (let i = 0; i < n; i++) { const c = F.c[F.ic = (F.ic + 1) % F.NC], a = Math.random() * 6.283, v = 0.1 + Math.random() * 0.25; c.x = (Math.random() - 0.5) * 0.08; c.y = o.b.H; c.z = 0.02; c.vx = Math.cos(a) * v; c.vz = 0.08 + Math.random() * 0.25; c.vy = 0.5 + Math.random() * 0.5; c.v = 2.2; c.a = a; c.w = 6 + Math.random() * 10; } F.vifsC = true; }
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), UN = new THREE.Vector3(1, 1, 1), COL = new THREE.Color(), COL2 = new THREE.Color();
function majEffets(dt, t) {
  if (F.vifs) { let vie = false; const A = F.points.geometry.attributes.position, B = F.points.geometry.attributes.color; for (let i = 0; i < F.N; i++) { const p = F.p[i]; if (p.v > 0) { p.v -= dt; vie = true; p.vy -= 0.75 * dt; const f = 1 - 1.6 * dt; p.vx *= f; p.vz *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } const k = p.v > 0 ? Math.min(1, 1.6 * p.v / p.d) * 1.5 : 0; A.setXYZ(i, p.x, p.y, p.z); B.setXYZ(i, p.r * k, p.g * k, p.b * k); } A.needsUpdate = B.needsUpdate = true; F.vifs = vie; }
  if (F.vifsC) { let vie = false; for (let i = 0; i < F.NC; i++) { const c = F.c[i]; let s = 0; if (c.v > 0) { c.v -= dt; vie = true; s = Math.min(1, c.v * 2.5); const f = 1 - 2.2 * dt; c.vx *= f; c.vz *= f; c.vy = Math.max(-0.16, c.vy - 1.3 * dt); c.x += (c.vx + Math.sin(t * 3 + i) * 0.03) * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.a += c.w * dt; } F.conf.setMatrixAt(i, M4.compose(V.set(c.x, c.y, c.z), Q.setFromEuler(E.set(c.a, c.a * 0.7, i)), UN).scale(UN.setScalar(Math.max(s, 1e-4)))); UN.setScalar(1); } F.conf.instanceMatrix.needsUpdate = true; F.conf.visible = F.vifsC = vie; }
  F.tChoc += dt; F.tEclair += dt; F.tColonne += dt;
  let k = F.tChoc / 0.5; if (k < 1) { F.choc.scale.setScalar(0.08 + 0.55 * sort(k) * F.force); regler(F.choc, F.coul, 0.75 * (1 - k)); } else F.choc.visible = false;
  k = F.tEclair / 0.28; if (k < 1) { F.eclair.scale.setScalar((0.25 + 0.35 * sort(k)) * F.force); regler(F.eclair, F.coul, 1.1 * (1 - k) ** 2); } else F.eclair.visible = false;
  k = F.tColonne / 1.3; for (const c of F.colonne) if (k < 1) { const h = 0.55 * sort(k * 3); c.scale.set(0.11 * (1 - 0.5 * k), h, 1); c.position.y = 0.05 + h / 2; regler(c, F.coul, 0.9 * (1 - k)); } else c.visible = false;
}

// ---------------------------------------------------------------- les lots
function modele(lot, coul, P) {
  let m; const lanceur = p => p.slot === 'engrenage' || p.slot === 'ressort', std = p => new THREE.MeshStandardMaterial(p);
  if (lot.type === 'skin') { const p = lot.piece; m = lanceur(p) ? creerPieceLanceur(p.id) : Top.creerPieceToupie(p.id, 1, lot.famille); if (lanceur(p)) habillerSkin(m, p.id, p.couleur, lot.famille); }
  else if (lot.type === 'piece') m = lanceur(lot.piece) ? creerPieceLanceur(lot.piece.id) : Top.creerPieceToupie(lot.piece.id);
  else if (lot.type === 'coffre') m = new THREE.Mesh(P.formes.coffre, P.laque);
  else { // terrain ou bureau : une petite maquette, avec l'icône du lot dessinée dessus
    const bureau = lot.type === 'bureau', image = canevas(256, 256, (x, n) => { x.fillStyle = bureau ? '#3a1050' : '#d9a35b'; x.fillRect(0, 0, n, n); x.strokeStyle = '#' + coul.getHexString(); x.lineWidth = 12; if (bureau) x.strokeRect(14, 14, 228, 228); else for (const r of [118, 84]) { x.beginPath(); x.arc(128, 128, r, 0, 6.3); x.stroke(); } x.font = '120px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText((lot.bureau || lot.terrain).icone, 128, 138); });
    const dessus = std({ map: image, roughness: 0.45, emissive: 0xffffff, emissiveMap: image, emissiveIntensity: 0.25 }), bord = std({ color: coul, emissive: coul, emissiveIntensity: 0.5, roughness: 0.4 }); m = new THREE.Group(); const poser = (g, mat, x, y, z) => { const q = new THREE.Mesh(g, mat); q.position.set(x, y, z); m.add(q); };
    if (bureau) { poser(new THREE.BoxGeometry(0.1, 0.006, 0.07), std({ color: 0x7a4a2a, roughness: 0.5 }), 0, 0, 0); for (const a of [-1, 1]) for (const c of [-1, 1]) poser(new THREE.CylinderGeometry(0.003, 0.002, 0.035, 10), P.laque.clone(), a * 0.043, -0.02, c * 0.028); for (const a of [-1, 1]) poser(new THREE.PlaneGeometry(0.05, 0.05).rotateY(a > 0 ? 0 : Math.PI), dessus, 0, 0.034, a * 0.0032); poser(new THREE.BoxGeometry(0.056, 0.056, 0.006), bord, 0, 0.032, 0); m.children.forEach(q => { if (q.material.vertexColors) { q.material.vertexColors = false; q.material.color.set(0xe0a63c); } }); }
    else { poser(new THREE.CylinderGeometry(0.05, 0.046, 0.010, 40), std({ color: 0x8a5a2b, roughness: 0.5 }), 0, 0, 0); poser(new THREE.CircleGeometry(0.047, 40).rotateX(-Math.PI / 2), dessus, 0, 0.0052, 0); poser(new THREE.TorusGeometry(0.0495, 0.0045, 8, 40).rotateX(Math.PI / 2), bord, 0, 0.005, 0); }
  }
  const b = new THREE.Box3().setFromObject(m), t = b.getSize(new THREE.Vector3()); m.position.sub(b.getCenter(new THREE.Vector3()));
  const g = new THREE.Group(), r = new THREE.Group(); g.scale.setScalar(0.06 / Math.max(t.x, t.y, t.z, 0.001)); g.add(m); r.add(g); r.visible = false; r.traverse(q => { q.layers.set(COUCHE); if (q.isMesh) q.castShadow = false; }); return r;
}
async function preparerLots(P, moi) { for (const l of o.lots) { await souffle(); if (jeton !== moi) return; l.m = modele(l.lot, l.c, P); F.g.add(l.m); await envoyer(P.g, l.m, true); if (jeton !== moi) return; l.pret = true; } }

// ---------------------------------------------------------------- écran : tout se décale à droite du menu sur PC
const feuille = `#ouverture.niche{left:var(--gauche,0px)}#ouverture.niche .ouverture-lots{width:min(920px,calc(100% - 24px));animation:niche-monte .35s ease-out}@keyframes niche-monte{from{opacity:0;transform:translateY(40px)}}
body.en-ouverture #nav,body.en-ouverture #refaireTutoMenu{pointer-events:none}body.en-ouverture #nav [data-nav],body.en-ouverture #navJouer,body.en-ouverture #refaireTutoMenu{filter:brightness(.55) saturate(.6)}
#ouverture.niche .ouverture-aide[style*="24px"]{top:auto!important;bottom:calc(var(--cartes,40vh) + 10px)!important;font-size:15px}
#ouvertureVite{pointer-events:auto;position:absolute;right:16px;bottom:20px;min-height:44px;padding:0 16px;z-index:2}#ouvertureVite[hidden]{display:none}
@media (max-width:720px){#ouverture.niche .ouverture-aide{bottom:calc(150px + env(safe-area-inset-bottom))}#ouvertureVite{right:50%;translate:50% 0;bottom:calc(88px + env(safe-area-inset-bottom))}}
@media (prefers-reduced-motion:reduce){.ouverture-aide,.ouverture-lots{animation:none!important}}`;
let ecran = null, vite = null, recap = null; const zone = { x0: 0, x1: 1, y0: 0, y1: 1 };
function preparerEcran() {
  if (ecran) return; ecran = document.getElementById('ouverture'); recap = document.getElementById('ouvertureLots'); const s = document.createElement('style'); s.textContent = feuille; document.head.append(s);
  vite = document.createElement('button'); vite.id = 'ouvertureVite'; vite.className = 'btn second'; vite.textContent = '⏩ Tout ouvrir'; vite.hidden = true; ecran.append(vite); vite.onclick = () => { surPasser?.(); toutReveler(); };
  new ResizeObserver(() => { mesurerZone(); setTimeout(mesurerZone, 450); }).observe(recap); /* deux fois : les cartes arrivent en grandissant */ addEventListener('resize', mesurerZone);
}
function mesurerZone() { if (!o) return; const W = innerWidth, H = innerHeight, pc = W > 720, n = document.getElementById('nav')?.getBoundingClientRect(), r = recap.getBoundingClientRect(), g = pc && n && n.width && n.right < W / 2 ? n.right : 0;
  ecran.style.setProperty('--gauche', g + 'px'); if (r.height) ecran.style.setProperty('--cartes', Math.round(H - r.top) + 'px');
  zone.x0 = g; zone.x1 = W; { const q = document.getElementById('guide')?.getBoundingClientRect(); zone.y0 = Math.max(pc ? 72 : 64, q?.height && q.bottom < H * 0.4 ? q.bottom + 8 : 0); } /* sous la bulle du tutoriel */ zone.y1 = r.height ? r.top - 40 : o.etape < 4 ? H - (pc ? 60 : 180) : H - (pc ? 170 : 260); }

// ---------------------------------------------------------------- déroulement
export function demarrerOuverture(save, n) {
  if (o) vider(); if (!boutique3dActive() || !F) { retenir(true); return Ancienne.demarrerOuverture(save, n); }
  globalThis.__fil?.(`ouverture de ${n} boîte(s)`);
  const P = etatBoutique3d(), choix = dernierChoix(), lots = tirerLots(save, n), id = lots.length > 1 ? 'carton' : 'paquet', achat = choix === id && (id === 'paquet' || lots.length === 5), b = P.coffrets[id], moi = ++jeton;
  o = { P, b, id, etape: 0, joue: -1, k: 0, ouvert: 0, age: 0, saut: new Ressort(0, 26, 0.35), leve: new Ressort(0, 24, 0.32), tasse: new Ressort(0, 30, 0.3), plat: new Ressort(0, 17, 0.28), lueur: new Ressort(0, 7), angle: 0, sortis: 0, attente: 0, tout: false, fini: false, finie: 0, manuel: 0, rx: 0, ry: 0, tremble: 0, meilleur: Math.max(...lots.map(l => RANG[l.rarete] || 0)),
    lots: lots.map((lot, i) => ({ lot, i, rang: RANG[lot.rarete] || 0, c: new THREE.Color((RARETES[lot.rarete] || RARETES.commune).couleur), m: null, pret: false, t: -1, x: 0, y: 0, z: 0, e: 1 })), depart: new THREE.Vector4(0, 0.38, -0.20, 0.54), tour: 0, produit: null };
  o.ordre = [...o.lots].sort((x, y) => x.rang - y.rang || x.i - y.i); o.couleur = o.ordre.at(-1).c;
  if (achat) { const m = produitDe(id); V.setFromMatrixPosition(m.matrixWorld).sub(P.g.position); o.depart.set(V.x, V.y, V.z, m.scale.x); o.tour = m.parent.rotation.y + m.rotation.y; m.visible = m.userData.ombre.visible = false; o.produit = m; }
  const im = achat || id === 'paquet' ? b.imageMat : b.stock; b.face.material = b.cotes.material = im; refermer(b); b.g.visible = true; F.g.visible = true; eteindre(); F.coul = NEUTRE; ranger();
  preparerEcran(); ecran.classList.add('niche'); document.body.classList.add('en-ouverture'); /* le menu attend « Continuer » : on ne perd pas la révélation */ vite.hidden = lots.length < 2; mesurerZone(); ranger();
  jouerScene(scene); scene.maitre = true; scene.finie = false; preparerLots(P, moi).catch(e => { console.warn('lots', e); if (jeton === moi) for (const l of o.lots) l.pret = true; });
  return lots;
}
function refermer(b) { b.sceau.tirer(0); b.sceau.o.visible = true; b.sceau.o.position.set(0, b.sceau.y, 0); b.sceau.o.rotation.set(0, 0, 0); for (const l of b.loquets) l.levier.rotation.z = l.anse.rotation.z = 0; b.porte.rotation.x = 0; b.couvercle.position.set(...b.axes.couvercle); b.couvercle.rotation.set(0, 0, 0); b.couvercle.visible = b.vis.visible = true; b.vis.position.set(...b.axes.vis); b.vis.rotation.set(0, 0, 0); b.plateau.position.y = 0.012; b.ressort.scale.y = 0.06; b.corps.rotation.set(0, 0, 0); b.corps.scale.set(1, 1, 1); b.g.scale.setScalar(1); }
function ranger() { // où se posent les lots : un seul, bien grand ; à plusieurs, en éventail sur PC et sur deux rangs au téléphone
  const n = o.lots.length, H = o.b.H, etroit = (zone.x1 - zone.x0) / (zone.y1 - zone.y0 + 1) < 1.05, rang1 = etroit && n > 3 ? 3 : n;
  o.demi = n === 1 ? 0.075 : (rang1 * 0.088 + 0.02) / 2; o.bas = n === 1 ? 0.02 : 0.05; o.haut = n === 1 ? H + 0.105 : H + (rang1 < n ? 0.125 : 0.085);
  o.lots.forEach((l, i) => { if (n === 1) { l.x = 0; l.y = H + 0.050; l.z = 0.035; l.e = 1.45; return; } const r = i < rang1 ? 0 : 1, m = r ? n - rang1 : rang1, a = (r ? i - rang1 : i) - (m - 1) / 2; l.x = a * 0.088; l.y = H + (rang1 < n ? 0.075 - r * 0.092 : 0.045) - a * a * 0.006; l.z = 0.15 - Math.abs(a) * 0.006; l.e = 1.32; });
}
export function cliquerOuverture() {
  if (!o) return Ancienne.cliquerOuverture(); if (o.etape >= 4) { accelerer(); return o.etape; }
  o.etape++; o.saut.v += calme.matches ? 0 : 0.9 + 0.25 * o.etape; o.tasse.v -= calme.matches ? 0 : 1.6 + 0.3 * o.etape; if (o.joue < 0) return o.etape;
  etincelles(5 + 3 * o.etape, 0, o.b.H, o.b.P / 2, o.b.L, 0.01, 0.12, 0.25, NEUTRE); return o.etape;
}
export function accelerer() { if (o && o.joue >= 4) o.attente = 0; } // un clic pendant la sortie : le lot suivant part tout de suite
export function toutReveler() { if (o) { o.tout = true; o.attente = 0; vite.hidden = true; } }
export const definirEclat = f => { surEclat = f; Ancienne.definirEclat(f); }, definirFin = f => { surFin = f; Ancienne.definirFin(f); }, definirPasser = f => { surPasser = f; };
export function tournerPieces(dx, dy) { if (!o) return Ancienne.tournerPieces(dx, dy); if (!o.fini) return; o.manuel = 2.5; o.ry += dx * 0.012; o.rx = borne(o.rx + dy * 0.012, -1.2, 1.2); }
export const majOuverture = (dt, t) => { if (!o) Ancienne.majOuverture(dt, t); }, vueOuverture = () => Ancienne.vueOuverture();
export function finirOuverture() {
  if (!o) { Ancienne.finirOuverture(); retenir(false); return; } if (o.finie) return; jeton++; o.finie = 1e-3; scene.maitre = false; vite.hidden = true; ecran.classList.remove('niche'); document.body.classList.remove('en-ouverture');
  for (const m of o.P.produits) { m.visible = m.userData.ombre.visible = true; } // le comptoir est regarni
}
function vider() { if (!o) return; for (const l of o.lots) l.m?.removeFromParent(); o.b.g.visible = false; F.g.visible = false; eteindre(); o = null; }
const borneP = x => Math.max(-0.5, Math.min(0.5, x)); // côté où se pose le lot, pour le son
const bruit = (n, p) => { try { son(n, p); } catch { /* un son ne doit jamais arrêter le jeu */ } };

const scene = { maitre: false, finie: false, jour: 1, lampe: 1, tube: 1, niche: 0, tremble: 0,
  quitter() { jeton++; scene.maitre = false; scene.finie = true; ecran?.classList.remove('niche'); document.body.classList.remove('en-ouverture'); if (vite) vite.hidden = true; vider(); },
  centre(c) { c.x = (zone.x0 + zone.x1) / 2; c.y = (zone.y0 + zone.y1) / 2; },
  camera(but, place, demi) { const ouvert = o.joue >= 4, h = ouvert ? o.haut : o.b.H + 0.055, b = ouvert ? o.bas : -0.02, l = ouvert ? Math.max(o.demi, o.lots.length > 1 ? 0 : o.b.L * 0.62) : o.b.L * 0.75;
    const fx = (zone.x1 - zone.x0) / place.W, fy = Math.max(0.15, (zone.y1 - zone.y0) / place.H); but.x = NICHE.x; but.y = NICHE.y + (h + b) / 2; but.z = NICHE.z + (ouvert && o.lots.length > 1 ? 0.13 : 0.03);
    but.d = Math.max(l / (demi * place.W / place.H * fx), (h - b) / 2 / (demi * fy)) * (ouvert ? 1.08 : 1.28 - 0.06 * Math.max(0, o.joue)) + 0.05; but.el = ouvert ? 0.13 : 0.24; },
  maj(dt, t) {
    if (!o) { scene.finie = true; return; } const b = o.b, cal = calme.matches; let r = Math.min(dt, 0.1); o.age += r;
    if (o.finie) { o.finie += r / (cal ? 0.05 : 0.32); const s = Math.max(0, 1 - doux(o.finie)); b.g.scale.setScalar(Math.max(s, 1e-3)); for (const l of o.lots) if (l.m) l.m.scale.setScalar(Math.max(l.e * s, 1e-3)); for (const m of F.nimbes) m.visible = false; F.lampe.intensity *= s; regler(F.halo, F.coul, 0.3 * s); F.rayons.visible = false; scene.niche = s; scene.jour = scene.lampe = scene.tube = 1; majEffets(r, t); if (o.finie >= 1) { vider(); scene.niche = 0; scene.finie = true; } return; }
    // Avancement : une étape après l'autre ; plus il y a de clics en attente, plus elles vont vite
    if (o.joue < 4) { const encore = o.joue < o.etape || o.joue < 0; if (encore && o.k >= 1) { o.k = 0; debut(o.joue + 1); }
      if (o.joue < 0) { o.joue = 0; o.k = 0; scene.niche = 0; } const retard = Math.max(0, o.etape - o.joue); o.k = Math.min(1, o.k + r / (cal ? 0.18 : DUREE[Math.min(3, o.joue)]) * (1 + 1.3 * retard)); }
    const n = o.joue, k = o.k; // étape en cours, avancement 0…1
    // Vol jusqu'à la niche, puis tassement
    if (n === 0) { const e = cal ? 1 : doux(k), s = o.depart.w + (1 - o.depart.w) * e; b.g.position.set(o.depart.x + (NICHE.x - o.depart.x) * e, o.depart.y + (NICHE.y - o.depart.y) * e + (cal ? 0 : Math.sin(Math.PI * e) * 0.13), o.depart.z + (NICHE.z - o.depart.z) * e); b.g.rotation.y = cal ? 0 : o.tour * (1 - e) + Math.PI * 2 * e; b.g.scale.setScalar(s); scene.niche = e; if (k >= 1 && !o.pose) { o.pose = true; b.g.position.set(NICHE.x, NICHE.y, NICHE.z); b.g.rotation.y = 0; b.g.scale.setScalar(1); if (!cal) { o.tasse.v = -2.2; etincelles(14, 0, 0.004, 0.02, b.L, b.P, 0.25, 0.08, NEUTRE); } bruit('bois', { volume: 0.5, hauteur: 0.8 }); } }
    const tas = cal ? 0 : o.tasse.vers(0, r), hop = cal ? 0 : Math.max(0, o.saut.vers(0, r)); b.corps.scale.set(1 - tas * 0.5, 1 + tas, 1 - tas * 0.5); b.corps.position.y = n < 4 ? hop * 0.35 : 0;
    const agit = cal || n < 2 || n > 3 ? 0 : (n === 2 ? 0.004 : 0.010) * (0.6 + 0.4 * Math.sin(t * 3.1)) + (o.suspense ? 0.012 : 0); b.corps.rotation.set(Math.sin(t * 43) * agit * 0.6, 0, Math.sin(t * 37) * agit);
    // 1. le sceau
    if (n >= 1 && b.sceau.o.visible) { const a = n > 1 ? 1 : k; b.sceau.tirer(doux(Math.min(1, a / 0.8))); if (a > 0.8) { const c = (a - 0.8) / 0.2; b.sceau.o.position.y = b.sceau.y - 0.12 * c * c; b.sceau.o.rotation.z = -0.5 * c; } if (a >= 1) b.sceau.o.visible = false; }
    // 2. les grenouillères ; le couvercle, libéré, se soulève
    if (n >= 2) { const a = n > 2 ? 1 : k; b.loquets.forEach((l, i) => { const q = (a - i * 0.16) / 0.5; l.levier.rotation.z = 1.5 * (cal ? doux(a) : dos(q)); l.anse.rotation.z = -2.5 * (cal ? doux(a) : dos((q - 0.35) / 0.9)); }); /* le levier s'ouvre, l'anse lâche le couvercle et retombe */ }
    const leve = o.leve.vers(n < 2 ? 0 : n === 2 ? (k > 0.55 ? 0.005 : 0) : 0.007 + (n === 3 && !cal ? 0.0015 * Math.sin(t * 19) : 0), r);
    // 3. la toupie-vis : dévissée, elle danse sur sa douille
    if (n === 3) { o.angle = Math.PI * 2 * TOURS * (cal ? doux(k) : k < 1 ? 1 - (1 - k) ** 1.8 : 1); const cran = Math.floor(o.angle / Math.PI); if (cran > (o.cran || 0) && k < 1) { o.cran = cran; sfx.visBoite?.(cran / (2 * TOURS), Math.max(0, o.etape - 3)); } /* un crissement par demi-tour */ if (k >= 1 && !cal) o.libre = (o.libre || 0) + r * 17; }
    if (n < 4) { b.couvercle.position.y = b.axes.couvercle[1] + leve; const p = n === 3 && k >= 1 && !cal ? 0.10 : 0; b.vis.position.y = b.axes.vis[1] + leve + o.angle / (Math.PI * 2) * PAS_VIS; b.vis.rotation.set(Math.cos(t * 7) * p, o.angle + (o.libre || 0), Math.sin(t * 7) * p); }
    // 4. tout s'ouvre
    if (n === 4) ouvrir(b, r, t, cal);
    lumiere(b, n, k, r, t, cal); majEffets(r, t);
  } };
function debut(n) { // une étape commence : son et étincelles à l'endroit de ce qui cède
  const b = o.b; o.joue = n; if (n === 1) { bruit('papier', { volume: 0.6, hauteur: 1.25 }); etincelles(12, 0, b.H, b.P / 2, b.L, 0.01, 0.12, 0.2, NEUTRE); }
  if (n === 2) { bruit('metalLeger', { volume: 0.5, hauteur: 1.1 }); bruit('metalLeger', { volume: 0.5, hauteur: 1.3, delai: 0.09 }); for (const s of [-1, 1]) etincelles(9, s * b.L / 2, b.H - 0.03, 0.01, 0.01, 0.02, 0.15, 0.2, NEUTRE); }
  if (n === 3) { bruit('metalLeger', { volume: 0.35, hauteur: 1.7 }); etincelles(16, 0, b.H + 0.02, 0, 0.03, 0.03, 0.2, 0.25, o.couleur); }
  if (n === 4) { o.k4 = 0; o.suspense = 0.22 + (calme.matches ? 0 : 0.16 * o.meilleur); mesurerZone(); }
}
function ouvrir(b, r, t, cal) {
  if (o.suspense > 0) { o.suspense -= r * (o.tout ? 3 : 1); scene.tremble = cal ? 0 : 0.0008; const a = Math.sin(t * 53) * 0.012 * (cal ? 0 : 1); b.corps.rotation.z = a; b.corps.scale.y = cal ? 1 : 0.985; b.vis.rotation.y += 24 * r; const y = b.axes.couvercle[1] + 0.007; b.couvercle.position.y = y - (cal ? 0 : 0.004); b.vis.position.y = b.axes.vis[1] + 0.003 + TOURS * PAS_VIS;
    if (o.suspense > 0 || !o.ordre[0].pret) return; o.suspense = 0; o.plat.v = cal ? 0 : 3; F.coul = o.couleur; F.force = 1 + 0.12 * o.meilleur; if (!cal) { F.tEclair = F.tChoc = 0; F.choc.position.set(0, b.H, 0.07); F.eclair.position.set(0, b.H, 0.08); etincelles(40 + 12 * o.meilleur, 0, b.H, 0, b.L * 0.7, b.P * 0.7, 0.35, 0.75, o.couleur); } bruit('bois', { volume: 0.7, hauteur: 0.65 }); sfx.ressortBoite?.(b.id === 'carton'); o.attente = cal ? 0 : 0.16; }
  scene.tremble = cal ? 0 : Math.max(0, scene.tremble - r * 0.004); const s = o.k4 += r * (cal ? 4 : 1), a = borne(s / 0.75), H = b.H, dz = -(b.P / 2 + 0.026 * b.k);
  // le couvercle saute, bascule en arrière et finit debout derrière la boîte
  b.couvercle.position.set(0, H + (cal ? 0 : 0.17 * 4 * a * (1 - a)) - (H - b.P / 2 - 0.008) * a * a, dz * doux(a * 1.15)); b.couvercle.rotation.x = -(Math.PI / 2 + 0.06) * doux(a) - (cal ? 0 : Math.PI * 2 * doux(a) * (b.id === 'carton' ? 0 : 1));
  // la toupie part de son côté et retombe sur sa pointe, dans le coin de la niche
  const v = borne(s / 0.9), vx = 0.135, vy = -0.036 + 0.0235; b.vis.position.set(vx * v, (H + 0.03) * (1 - v * v) + vy * v * v + (cal ? 0 : 0.55 * v * (1 - v)), 0.03 * v); const p = v < 1 ? 0.5 * (1 - v) : 0.09; b.vis.rotation.set(Math.cos(t * 5) * p, b.vis.rotation.y + (cal ? 0 : 20 * r), Math.sin(t * 5) * p);
  // la porte n'est plus tenue : elle tombe et rebondit sur le socle
  const q = borne((s - 0.10) / 0.42), c = s - 0.52, MAX = 1.66; b.porte.rotation.x = MAX * (cal ? doux(q) : q * q) - (c > 0 && !cal ? Math.abs(Math.sin(c * 13)) * 0.22 * Math.exp(-6 * c) : 0); if (q >= 1 && !o.boum) { o.boum = true; bruit('bois', { volume: 0.45, hauteur: 1.1 }); etincelles(10, 0, 0.01, b.P / 2 + 0.08, b.L, 0.02, 0.15, 0.08, NEUTRE); }
  const y = Math.max(0.012, 0.012 + 0.048 * Math.max(0, o.plat.vers(1, r))); b.plateau.position.y = y; b.ressort.scale.y = Math.max(0.05, (y - 0.009) / 0.05);
  // les lots sortent un par un, le meilleur en dernier
  o.attente -= r; const suivant = o.ordre[o.sortis];
  if (suivant && o.attente <= 0 && suivant.pret) { suivant.t = 0; sfx.lotBoite?.(o.sortis, borneP(suivant.x * 2.5)); o.sortis++; const apres = o.ordre[o.sortis]; o.attente = !apres ? 0 : o.tout ? 0.10 : cal ? 0.15 : 0.52 + (o.sortis === o.ordre.length - 1 ? 0.18 * apres.rang : 0); }
  let sortis = 0; for (const l of o.lots) { if (l.t < 0) continue; const D = cal ? 0.2 : 0.62, av = l.t; l.t += r; const e = borne(l.t / D), m = l.m, g = cal ? 1 : dos(e), haut = b.H + 0.03; m.visible = true;
    if (cal) m.position.set(l.x, l.y, l.z); else { const u = doux(e), w = 1 - u; m.position.set(2 * w * u * l.x * 0.2 + u * u * l.x, w * w * (y + 0.03) + 2 * w * u * (haut + 0.05) + u * u * l.y, 2 * w * u * 0.03 + u * u * l.z); }
    if (av < D * 0.45 && l.t >= D * 0.45) eclat(l, cal);
    m.scale.setScalar(Math.max(0.05, l.e * (cal ? e : 0.35 + 0.65 * g))); if (o.manuel <= 0) l.a = (l.a || 0) + r * (cal ? 0.5 : 0.9 + 12 * (1 - e) ** 2); m.rotation.set((l.lot.type === 'terrain' ? 0.75 : 0.28) + o.rx, (l.a || 0) + o.ry, 0); if (!cal && e >= 1) m.position.y += Math.sin(t * 2 + l.i) * 0.0025;
    if (e >= 1) sortis++; const h = F.nimbes[l.i]; h.position.copy(m.position); h.position.z -= 0.045; regler(h, l.c, (0.42 + 0.10 * l.rang) * e * (cal ? 1 : 0.92 + 0.08 * Math.sin(t * 4 + l.i))); }
  o.manuel -= r; if (!o.fini && sortis === o.lots.length) { o.fini = true; vite.hidden = true; surFin?.(); }
}
function eclat(l, cal) { surEclat?.(l.rang, o.b); F.coul = l.c; F.force = 0.7 + 0.16 * l.rang; if (cal) return; const p = l.m.position; F.tEclair = F.tChoc = 0; F.choc.position.set(p.x, p.y, 0.07); F.eclair.position.set(p.x, p.y, 0.06); if (l.rang >= 2) F.tColonne = 0; etincelles(12 + 14 * l.rang, p.x, p.y, 0.04, 0.03, 0.03, 0.25 + 0.05 * l.rang, 0.45, l.c); if (l.rang >= 3) { confettis(l.rang > 3 ? 70 : 45); scene.tremble = 0.0014; } }
function lumiere(b, n, k, r, t, cal) {
  const but = n < 1 ? 0 : n === 1 ? 0.12 : n === 2 ? 0.45 : n === 3 ? 0.8 : o.suspense > 0 ? 1.25 : 0.75, l = Math.max(0, o.lueur.vers(but, r)), bat = cal ? 1 : 0.88 + 0.12 * Math.sin(t * (n === 3 ? 9 : 5));
  COL.copy(NEUTRE); if (n === 3) COL.lerp(o.couleur, doux(k * 1.4)); else if (n > 3) COL.copy(o.suspense > 0 ? o.couleur : F.coul); COL2.copy(COL);
  F.lampe.color.copy(COL); F.lampe.intensity = l * 0.55 * bat; F.lampe.position.set(NICHE.x, NICHE.y + (n < 4 ? b.H + 0.03 : 0.14), NICHE.z + (n < 4 ? b.P / 2 + 0.06 : 0.10));
  F.halo.position.set(0, b.H * 0.75, -0.085); F.halo.scale.set(0.36, 0.5 + 0.08 * l, 1); /* la niche fait 34 cm de large */ regler(F.halo, COL2, l * 0.55 * bat); F.rayons.position.set(0, b.H * 0.8, -0.08); F.rayons.scale.setScalar(0.40); F.rayons.rotation.z = cal ? 0 : t * 0.25; regler(F.rayons, COL2, n < 3 ? 0 : (n === 3 ? 0.5 * k : 0.65) * bat);
  const fu = n >= 2 && (n < 4 || o.suspense > 0) ? l * bat : 0, h = 0.022 + 0.035 * l; F.fuites.forEach((m, i) => { const s = i - 1; m.scale.set(i === 1 ? b.L * 1.05 : b.P * 1.05, h, 1); m.position.set(s * (b.L / 2 + 0.006), b.H + h / 2, i === 1 ? b.P / 2 + 0.006 : 0); m.rotation.y = s * Math.PI / 2; regler(m, COL2, fu * 0.9); });
  scene.jour = n === 0 ? 1 - 0.6 * doux(k * 1.5 - 0.5) : n < 4 ? 0.4 - 0.05 * n : 0.42; scene.lampe = n === 0 ? 1 - 0.15 * doux(k) : n < 4 ? 0.85 - 0.08 * n : 0.95; scene.tube = n < 4 ? Math.max(0.35, 1 - 0.65 * (n + (n ? 0 : k))) : 0.35;
}
export const etatOuverture = () => o && { etape: o.etape, joue: o.joue, k: o.k, sortis: o.sortis, fini: o.fini, prets: o.lots.filter(l => l.pret).length, id: o.id };
