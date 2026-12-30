// Décor des TERRAINS (thèmes de bureau) modélisés dans Blender (17/12, Louis : « refais les terrains sur Blender : de vrais modèles
// beaux et très détaillés, qui donnent une ambiance, avec un peu de mouvement ; la poêle d'où sort de la fumée, c'est moche »).
// Modèles : outils/blender/decor3.py → assets/modeles/decor-<thème>.glb, chargés SEULEMENT quand on joue sur ce thème.
// Chaque ensemble est posé par son nom (PLACEMENTS) ; ses pièces mobiles (enfants : flammes, couvercle, lune, queue…) et ses points
// d'émission (« emet_* ») sont retrouvés par leur nom. Particules douces (fumée, vapeur, bulles, braises) : émetteurs ci-dessous.
// Ancien décor (formes simples de scene.js DECORS et ambiance3d.js BUREAUX) : en place, masqué ; globalThis.__DECOR_TERRAINS_V1 = true
// pour le revoir.
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/jsm/loaders/GLTFLoader.js';
import { MODE_SUR } from './compat.js';

export const THEMES_V3 = ['cuisine', 'espace', 'marin', 'gateau', 'volcan'];
const V = new URL(import.meta.url).searchParams.get('v') || '0';
let outils = null; // { scene, nuage, cliquable, DESSUS_TABLE } donnés par ambiance3d.js
const fichiers = {}, groupes = {}, vies = {}; // thème → scène glTF / groupe posé / fonction d'animation
let actif = null, lumiere = null;
export const initDecorTerrains = o => { outils = o; };
export const groupeTerrain = id => groupes[id];
export const decorTerrainPret = id => !!groupes[id] && !globalThis.__DECOR_TERRAINS_V1;

// ---------------------------------------------------------------- textures des particules (dessinées une fois)
const TEX = {};
function texture(nom) {
  if (TEX[nom]) return TEX[nom];
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  if (nom === 'fumee') { // bouffée : plusieurs boules douces qui se chevauchent (bord irrégulier, pas un rond parfait)
    let s = 7; const h = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 14; i++) { const x = 64 + (h() - 0.5) * 44, y = 64 + (h() - 0.5) * 44, r = 18 + h() * 26;
      const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, 'rgba(255,255,255,.32)'); d.addColorStop(0.6, 'rgba(255,255,255,.12)'); d.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = d; g.fillRect(0, 0, 128, 128); }
    const m = g.createRadialGradient(64, 64, 30, 64, 64, 64); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,1)'); // bords qui s'effacent
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = m; g.fillRect(0, 0, 128, 128);
  } else if (nom === 'bulle') { // bulle : anneau clair + reflet
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.stroke();
    const d = g.createRadialGradient(64, 64, 20, 64, 64, 56); d.addColorStop(0, 'rgba(255,255,255,0)'); d.addColorStop(1, 'rgba(255,255,255,.25)'); g.fillStyle = d; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(44, 42, 12, 7, -0.7, 0, 7); g.fill();
  } else { // rond doux (braises, étincelles)
    const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(0.25, 'rgba(255,255,255,.8)'); d.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = d; g.fillRect(0, 0, 128, 128);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (TEX[nom] = t);
}

// ---------------------------------------------------------------- émetteur de particules (réserve fixe, aucune allocation en jeu)
// o : { n, tex, c0, c1, taux, vie: [a, b], taille: [début, fin], vitesse: [x, y, z], alea, ecart, monte, vent, opacite, additif, tourne }
function emetteur(g, noeud, o) {
  const n = o.n, pos = new Float32Array(n * 3), taille = new Float32Array(n), alpha = new Float32Array(n), angle = new Float32Array(n), mix = new Float32Array(n);
  const P = Array.from({ length: n }, () => ({ age: 1, vie: 1, vx: 0, vy: 0, vz: 0, rot: 0, vr: 0, t0: 0 }));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aTaille', new THREE.BufferAttribute(taille, 1));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(alpha, 1)); geo.setAttribute('aAngle', new THREE.BufferAttribute(angle, 1)); geo.setAttribute('aMix', new THREE.BufferAttribute(mix, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: o.additif ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { tex: { value: texture(o.tex || 'fumee') }, c0: { value: new THREE.Color(o.c0 ?? 0xffffff) }, c1: { value: new THREE.Color(o.c1 ?? o.c0 ?? 0xffffff) }, opacite: { value: o.opacite ?? 0.5 }, echelle: { value: 400 } },
    vertexShader: `attribute float aTaille, aAlpha, aAngle, aMix; uniform float echelle; varying float vAlpha, vAngle, vMix;
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = aTaille * echelle / -mv.z; gl_Position = projectionMatrix * mv; vAlpha = aAlpha; vAngle = aAngle; vMix = aMix; }`,
    fragmentShader: `uniform sampler2D tex; uniform vec3 c0, c1; uniform float opacite; varying float vAlpha, vAngle, vMix;
      void main() { vec2 p = gl_PointCoord - 0.5; float c = cos(vAngle), s = sin(vAngle); p = vec2(c * p.x - s * p.y, s * p.x + c * p.y) + 0.5;
        vec4 t = texture2D(tex, p); float a = t.a * vAlpha * opacite; if (a < 0.003) discard; gl_FragColor = vec4(mix(c0, c1, vMix) * t.rgb, a); }` });
  m.userData.points = true; // ambiance3d.js règle « echelle » (taille réelle à l'écran, PC comme téléphone)
  const pts = new THREE.Points(geo, m); pts.frustumCulled = false; pts.renderOrder = 2; g.add(pts);
  const ici = new THREE.Vector3(), aleat = (a, b) => a + Math.random() * (b - a);
  let reste = 0, suivant = 0;
  const naitre = (dir) => {
    const p = P[suivant]; const i = suivant; suivant = (suivant + 1) % n;
    p.age = 0; p.vie = aleat(...o.vie); const e = o.ecart || 0, a = o.alea || 0, v = dir || o.vitesse || [0, 0.05, 0];
    pos[i * 3] = ici.x + aleat(-e, e); pos[i * 3 + 1] = ici.y + aleat(-e, e) * 0.3; pos[i * 3 + 2] = ici.z + aleat(-e, e);
    p.vx = v[0] + aleat(-a, a); p.vy = v[1] + aleat(-a, a) * 0.5; p.vz = v[2] + aleat(-a, a); p.rot = Math.random() * 6.28; p.vr = aleat(-1, 1) * (o.tourne ?? 0.4); p.t0 = Math.random() * 6.28;
  };
  for (let i = 0; i < n; i++) alpha[i] = 0;
  const api = {
    pts, taux: o.taux ?? 0,
    rafale(k, dir) { majSource(); for (let i = 0; i < k; i++) naitre(dir?.()); },
    maj(dt, t) {
      majSource();
      let vu = true; for (let q = noeud; q && q !== g; q = q.parent) if (!q.visible) { vu = false; break; }
      reste += (vu ? api.taux : 0) * dt; while (reste >= 1) { naitre(o.dirAuto?.()); reste -= 1; }
      for (let i = 0; i < n; i++) {
        const p = P[i]; if (p.age >= 1) { alpha[i] = 0; continue; }
        p.age += dt / p.vie; const u = Math.min(1, p.age);
        p.vy += (o.monte || 0) * dt; const fr = Math.exp(-(o.freine ?? 0.6) * dt); p.vx *= fr; p.vz *= fr; if (o.freineY) p.vy *= Math.exp(-o.freineY * dt);
        pos[i * 3] += (p.vx + Math.sin(t * 1.3 + p.t0) * (o.vent || 0)) * dt; pos[i * 3 + 1] += p.vy * dt; pos[i * 3 + 2] += (p.vz + Math.cos(t * 1.1 + p.t0) * (o.vent || 0) * 0.6) * dt;
        taille[i] = o.taille[0] + (o.taille[1] - o.taille[0]) * Math.sqrt(u);
        alpha[i] = Math.min(1, u / (o.entree ?? 0.15)) * (1 - u) ** (o.sortie ?? 1.3) * (o.scintille ? 0.6 + 0.4 * Math.sin(t * 25 + p.t0 * 3) : 1);
        angle[i] = p.rot + p.vr * u * p.vie; mix[i] = u;
      }
      for (const a of ['position', 'aTaille', 'aAlpha', 'aAngle', 'aMix']) geo.attributes[a].needsUpdate = true;
    },
  };
  function majSource() { noeud.updateWorldMatrix(true, false); noeud.getWorldPosition(ici); g.worldToLocal(ici); }
  return api;
}

// ---------------------------------------------------------------- outils d'animation
const bruit = (t, k = 0) => (Math.sin(t * 7.1 + k) * 0.5 + Math.sin(t * 13.3 + k * 2.1) * 0.3 + Math.sin(t * 23.7 + k * 3.7) * 0.2); // −1..1, vacillement de flamme
const amorti = (u, f, k = 5) => Math.exp(-k * u) * Math.sin(u * f);
function propreMateriau(o) { o.traverse(m => { if (m.isMesh) m.material = m.material.clone(); }); return o; } // pour faire varier l'éclat d'UN objet
function eclat(o, v) { o.traverse(m => { if (m.isMesh && m.material.emissive) m.material.emissiveIntensity = v; }); }
// Pose d'un ensemble par son nom ; anim au clic : voir ambiance3d.js (saut, tremble, toupie… ; null = seulement le bruit et surClic)
// Deux places par objet : sur PC (écran large) on voit les CÔTÉS de l'arène, sur téléphone (portrait) le HAUT et le BAS
// (cadrages mesurés le 17/12 : la table s'arrête à z = ±0,9, il ne reste en portrait que les coins et deux bandes étroites) ;
// tel : [x, z, ry, y, échelle] en portrait (sinon même place), ou 'cache' (masqué en portrait).
let racines = [];
// 30/12 : lu une fois par changement de taille (à chaque image, cette lecture obligeait le navigateur à recalculer la page)
let enPortrait = innerWidth < innerHeight; addEventListener('resize', () => { enPortrait = innerWidth < innerHeight; });
const portrait = () => globalThis.__ALLEGE_AVANT ? innerWidth < innerHeight : enPortrait;
function placer(o, pt = portrait()) {
  const cache = pt && o.userData.poses.tel === 'cache'; o.visible = !cache; // sur téléphone, certains objets n'ont pas de place : masqués
  const [x, z, ry, y, e] = (pt && !cache && o.userData.poses.tel) || o.userData.poses.pc;
  o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(e); o.userData.y = y;
}
function poser(g, scn, nom, x, z, ry = 0, anim = 'tremble', matiere = 'bois', { y = 0, echelle = 1, surClic, tel } = {}) {
  const src = scn.getObjectByName(nom); if (!src) return null;
  const o = src.clone(true); o.rotation.set(0, ry, 0);
  o.userData.poses = { pc: [x, z, ry, y, echelle], tel: tel === 'cache' ? tel : tel && [tel[0], tel[1], tel[2] ?? ry, tel[3] ?? y, tel[4] ?? echelle] };
  placer(o); racines.push(o);
  o.traverse(m => { if (m.isMesh) { const e = m.material.emissive && m.material.emissiveIntensity > 0 && m.material.emissive.getHex() !== 0; m.castShadow = !e; m.receiveShadow = !e; if (e) m.material.toneMapped = false; } });
  g.add(o); outils.cliquable(o, anim, matiere).userData.clic.surClic = surClic;
  return o;
}
const N = (o, nom) => o?.getObjectByName(nom);
// Halo doux autour d'une flamme (sprite additif) : une flamme de bougie fait quelques pixels, son halo se voit de loin
function halo(parent, couleur, taille, y = 0) {
  const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture('rond'), color: couleur, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
  h.scale.setScalar(taille); h.position.y = y; h.renderOrder = 3; parent.add(h); return h;
}

// ================================================================ les thèmes : objets, particules, lumière et vie
const CONSTRUIRE = {
  cuisine(g, s) {
    // Réchaud à gaz et poêle (œufs, lard) : flammes bleues qui vacillent, fumée de cuisson légère, lueur bleutée sur le plan de travail
    const r = poser(g, s, 'rechaud', -0.86, -0.36, 2.35, null, 'fonte', { echelle: 0.85, tel: [-0.5, -0.7, 2.35, 0, 0.8] });
    const flammes = N(r, 'flammes'), poele = N(r, 'poele');
    const fumee = emetteur(g, N(r, 'emet_fumee'), { n: 40, tex: 'fumee', c0: 0xf6f3ee, c1: 0xc4c0ba, taux: 5, vie: [2.2, 3.2], taille: [0.05, 0.22], vitesse: [0, 0.055, 0], alea: 0.012, ecart: 0.05, monte: 0.006, vent: 0.012, opacite: 0.5, tourne: 0.5, sortie: 1.6 });
    r.userData.clic.surClic = () => { fumee.rafale(10); r.userData.secoue = performance.now() / 1000; };
    const b = poser(g, s, 'bouilloire', 0.86, -0.5, 2.75, 'tremble', 'acier', { tel: [0.52, -0.7, 2.75, 0, 0.85] });
    const couv = N(b, 'couvercle'), dirBec = new THREE.Vector3();
    const vapeur = emetteur(g, N(b, 'emet_vapeur'), { n: 40, tex: 'fumee', c0: 0xffffff, c1: 0xdfe6ea, vie: [1.2, 2.0], taille: [0.03, 0.2], alea: 0.02, ecart: 0.005, monte: 0.06, freine: 1.6, vent: 0.01, opacite: 0.55, tourne: 0.8, sortie: 1.8 });
    const jet = () => { dirBec.set(0.13, 0.05, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), b.rotation.y); return [dirBec.x, dirBec.y, dirBec.z]; };
    let prochain = 3, siffle = 0;
    b.userData.clic.surClic = () => { siffle = performance.now() / 1000; vapeur.rafale(16, jet); };
    poser(g, s, 'planche', 0.85, 0.32, 1.5, 'tremble', 'bois', { echelle: 0.75, tel: [0, -0.8, 0.08, 0, 0.7] });
    poser(g, s, 'ustensiles', 0.86, -0.13, 0.4, 'tremble', 'ceramique', { tel: 'cache' });
    poser(g, s, 'fruits', -0.85, 0.04, 0.2, 'tremble', 'ceramique', { echelle: 0.85, tel: [0.52, 0.72, 0.2, 0, 0.8] });
    poser(g, s, 'torchon', -0.84, 0.36, 1.57, 'tremble', 'papier', { echelle: 0.8, tel: [-0.5, 0.74, 0.2, 0, 0.7] });
    poser(g, s, 'moulins', -0.7, 0.56, 0.3, 'saut', 'bois', { tel: 'cache' });
    outils.nuage(g, 50, 0xfff4e0, 0.01, [-0.9, 0.9, 0.09, 0.5, -0.8, 0.3], { opacite: 0.3, maj: outils.flotte });
    lumiereVers(N(r, 'emet_lueur'), 0x7aa8ff, 0.35);
    return (t, dt) => {
      flammes.scale.set(1 + 0.08 * bruit(t, 1), 1 + 0.22 * bruit(t * 1.3, 2), 1 + 0.08 * bruit(t, 3)); flammes.rotation.y = t * 0.6;
      const sec = r.userData.secoue ? (t - r.userData.secoue) : 9; poele.rotation.z = sec < 1 ? 0.03 * amorti(sec, 30, 4) : 0; poele.position.y = poele.userData.y0 ??= poele.position.y;
      if (sec < 1) poele.position.y += 0.006 * Math.max(0, Math.sin(sec * 25)) * (1 - sec);
      lumiere.intensity = (0.35 + 0.07 * bruit(t, 5)) * (outils.intensiteLumiere ?? 1);
      // la bouilloire chauffe : toutes les 5 à 8 s, un jet de vapeur par le bec et le couvercle qui tressaute
      prochain -= dt; if (prochain <= 0) { prochain = 5 + Math.random() * 3; siffle = t; vapeur.rafale(9, jet); }
      const u = t - siffle; couv.rotation.x = u < 1.2 ? 0.05 * amorti(u, 40, 3) : 0; couv.rotation.z = u < 1.2 ? 0.04 * amorti(u, 33, 3) : 0;
      if (u < 1.4 && Math.random() < 0.5) vapeur.rafale(1, jet);
      fumee.maj(dt, t); vapeur.maj(dt, t);
    };
  },

  espace(g, s) {
    // Géante gazeuse et sa lune, satellite aux panneaux qui pivotent, astéroïdes qui tournoient, fusée qui passe au loin
    g.position.y = 0; // pas de table dans l'espace
    const pl = poser(g, s, 'planete', 0.85, -0.42, 0, null, 'pierre', { y: -0.05, echelle: 0.42, tel: [0.32, -1.42, 0, -0.25, 0.75] });
    const globe = N(pl, 'globe'), lune = N(pl, 'lune');
    pl.rotation.set(0.25, 0, -0.2);
    const sat = poser(g, s, 'satellite', -0.84, -0.3, 0.5, null, 'alu', { y: 0.12, echelle: 0.62, tel: [-0.42, -1.05, 0.5, 0.25, 0.9] });
    const p0 = N(sat, 'panneau0'), p1 = N(sat, 'panneau1'), feu = propreMateriau(N(sat, 'feu'));
    const asts = [[-0.86, 0.22, 0.0, [-0.55, -0.8]], [0.82, 0.16, 0.1, [0.62, -0.76]], [-0.68, -0.62, 0.0, [-0.12, -1.3]], [0.7, -0.62, 0.0, [0.48, 1.0]], [0.64, 0.54, 0.0, [-0.46, 0.96]]].map(([x, z, y, tel], k) => {
      const a = poser(g, s, 'ast' + k, x, z, k, 'toupie', 'pierre', { y: y + 0.04, tel }); a.userData.v = [0.2 + 0.15 * k, 0.13 + 0.07 * k]; return a; });
    const fu = poser(g, s, 'fusee', 0, -1.5, 0, null, 'alu', { y: 0.3 }); const flamme = N(fu, 'flamme');
    const gaz = emetteur(g, N(fu, 'emet_reacteur'), { n: 50, tex: 'rond', c0: 0xffd27a, c1: 0xff3a10, taux: 30, vie: [0.35, 0.6], taille: [0.03, 0.005], alea: 0.02, ecart: 0.005, opacite: 0.9, additif: true, freine: 0.5 });
    const etoiles = outils.nuage(g, 140, 0xcfe0ff, 0.016, [-1.7, 1.7, -0.6, 1.0, -2.0, 0.5], { opacite: 0.8, maj: () => false });
    const ax = new THREE.Vector3(), av = new THREE.Vector3();
    sat.userData.clic.surClic = () => { sat.userData.pirouette = performance.now() / 1000; };
    fu.userData.clic.surClic = () => { fu.userData.turbo = performance.now() / 1000; };
    let tf = 0;
    return (t, dt) => {
      globe.rotation.y += dt * 0.12; lune.rotation.y = t * 0.22;
      const pir = sat.userData.pirouette ? Math.max(0, 1 - (t - sat.userData.pirouette) / 2) : 0;
      sat.rotation.y = 0.5 + t * 0.08 + pir * pir * 6; sat.position.y = sat.userData.y + 0.025 * Math.sin(t * 0.7); sat.rotation.z = 0.15 * Math.sin(t * 0.4);
      p0.rotation.x = p1.rotation.x = Math.sin(t * 0.3) * 0.6;
      eclat(feu, (t % 1.6) < 0.12 ? 2.5 : 0.1);
      for (const a of asts) { a.rotation.x += dt * a.userData.v[0]; a.rotation.z += dt * a.userData.v[1]; }
      // la fusée fait le tour de la scène au loin (ellipse derrière l'arène), nez dans le sens de la marche
      const turbo = fu.userData.turbo ? Math.max(0, 1 - (t - fu.userData.turbo) / 2.5) : 0;
      tf += dt * (0.12 + 0.25 * turbo); const a = tf;
      const [rx, rz] = g.userData.portrait ? [0.55, 1.2] : [0.84, 0.62]; // elle fait le tour de l'arène (côtés sur PC, haut et bas sur téléphone)
      ax.set(Math.cos(a) * rx, 0.3 + 0.08 * Math.sin(a * 2), -0.05 + Math.sin(a) * rz);
      av.set(-Math.sin(a) * rx, 0.2 * Math.cos(a * 2), Math.cos(a) * rz).normalize();
      fu.position.copy(ax); fu.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), av);
      flamme.scale.set(1 + 0.15 * bruit(t, 1), 1 + 0.35 * bruit(t * 1.5, 2) + turbo, 1 + 0.15 * bruit(t, 3));
      gaz.taux = 30 + 40 * turbo; gaz.maj(dt, t);
      etoiles.material.uniforms.opacite.value = 0.6 + 0.25 * Math.sin(t * 2.3);
    };
  },

  marin(g, s) {
    // Ancre et chaîne, coffre au trésor qui s'entrouvre en lâchant des bulles, coraux, algues qui ondulent, coquillages, poissons
    poser(g, s, 'ancre', 0.84, -0.42, 0.5, 'tremble', 'fonte', { echelle: 0.7, tel: [0.5, -0.72, 0.3, 0, 0.55] });
    const cof = poser(g, s, 'coffre', -0.86, -0.5, 0.35, null, 'bois', { tel: [-0.5, -0.7, 0.2, 0, 0.85] }); const couv = N(cof, 'couvercle'); const ouvert0 = couv.rotation.x;
    const bullesC = emetteur(g, N(cof, 'emet_bulles'), { n: 40, tex: 'bulle', c0: 0xe8fbff, taux: 0.8, vie: [2.5, 3.5], taille: [0.012, 0.022], vitesse: [0, 0.16, 0], alea: 0.03, ecart: 0.06, vent: 0.03, opacite: 0.75, entree: 0.05, sortie: 0.4, tourne: 0 });
    let ouvre = -9; cof.userData.clic.surClic = () => { ouvre = performance.now() / 1000; bullesC.rafale(14); };
    poser(g, s, 'corail_rouge', -0.64, -0.64, 0.3, 'tremble', 'pierre', { tel: [-0.2, -0.8] });
    poser(g, s, 'corail_orange', 0.62, -0.66, 1.4, 'tremble', 'pierre', { tel: [0.2, -0.82] });
    poser(g, s, 'corail_violet', 0.84, 0.1, 2.2, 'tremble', 'pierre', { tel: 'cache' });
    poser(g, s, 'corail_cerveau', -0.86, 0.04, 0, 'tremble', 'pierre', { tel: [-0.55, 0.72] });
    const algues = [['algue0', -0.88, -0.2, [-0.66, -0.42]], ['algue1', 0.86, -0.15, [0.66, -0.42]], ['algue2', -0.6, 0.55, 'cache']].map(([n, x, z, tel], k) => {
      const a = poser(g, s, n, x, z, k * 2, 'tremble', 'plante', { tel }); const ms = []; a.traverse(m => { if (m.isMesh) { m.geometry = m.geometry.clone(); ms.push({ m, base: m.geometry.attributes.position.array.slice() }); } });
      a.userData.ms = ms; a.userData.h = Math.max(...ms.flatMap(({ base }) => Array.from({ length: base.length / 3 }, (_, i) => base[i * 3 + 1]))); return a; });
    poser(g, s, 'st_jacques', 0.82, 0.34, 0.6, 'saut', 'ceramique', { tel: [0.52, 0.74] });
    poser(g, s, 'etoile', -0.76, 0.44, 0.4, 'saut', 'caoutchouc', { tel: [0, -0.82] });
    poser(g, s, 'conque', 0.7, 0.58, 2.4, 'saut', 'ceramique', { tel: 'cache' });
    const pal = poser(g, s, 'palourde', -0.84, 0.27, 0.3, null, 'ceramique', { tel: 'cache' }); const valve = N(pal, 'valve');
    let ouvreP = -9; pal.userData.clic.surClic = () => { ouvreP = performance.now() / 1000; };
    const poissons = [['clown', 0.82, 0.26, 0.32, 1], ['chirurgien', 0.9, 0.36, 0.22, -1]].map(([n, R, y, v, sens], k) => ({ o: poser(g, s, n, 0, 0, 0, null, 'caoutchouc', { y, echelle: 1.2 }), R, y, v, sens, ph: k * 2.5 }));
    for (const p of poissons) { p.q = N(p.o, p.o.name + '_queue'); p.o.userData.clic.surClic = () => { p.fuite = performance.now() / 1000; }; }
    outils.nuage(g, 45, 0xe8fbff, 0.02, [-1.0, 1.0, 0.0, 0.8, -0.9, 0.3], { additif: false, opacite: 0.5, maj: outils.monte(0.12) });
    // rayons de lumière qui descendent de la surface et ondulent (plans additifs très légers)
    const rayons = [];
    const grad = (() => { const c = document.createElement('canvas'); c.width = 8; c.height = 128; const x = c.getContext('2d'); const d = x.createLinearGradient(0, 0, 0, 128); d.addColorStop(0, 'rgba(255,255,255,.55)'); d.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = d; x.fillRect(0, 0, 8, 128); return new THREE.CanvasTexture(c); })();
    for (let k = 0; k < 5; k++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.18 + 0.1 * (k % 2), 1.6), new THREE.MeshBasicMaterial({ map: grad, color: 0xbdf3ff, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      p.position.set(-1.2 + k * 0.6, 0.75, -1.25 + 0.1 * k); p.rotation.set(0, 0, -0.35); p.userData.ph = k * 1.7; g.add(p); rayons.push(p); }
    lumiereVers(null);
    return (t, dt) => {
      const u = t - ouvre, cyc = (t % 9) / 9; // le coffre s'entrouvre tout seul toutes les 9 s
      couv.rotation.x = ouvert0 - (u < 2 ? 0.45 * Math.sin(Math.PI * u / 2) : 0) - (cyc > 0.8 ? 0.12 * Math.sin(Math.PI * (cyc - 0.8) / 0.2) : 0);
      if (cyc > 0.85 && cyc < 0.87 && Math.random() < 0.3) bullesC.rafale(2);
      const up = t - ouvreP, cp = (t % 7) / 7;
      valve.rotation.x = -(up < 2.5 ? 0.7 * Math.sin(Math.PI * Math.min(1, up / 2.5)) : 0) - (cp > 0.7 ? 0.25 * Math.sin(Math.PI * (cp - 0.7) / 0.3) : 0);
      for (const [k, a] of algues.entries()) for (const { m, base } of a.userData.ms) { // l'algue ondule, plus fort vers le haut
        const P = m.geometry.attributes.position.array, h = a.userData.h;
        for (let i = 0; i < P.length; i += 3) { const y = base[i + 1] / h, f = y * y; P[i] = base[i] + f * 0.05 * Math.sin(t * 1.1 + y * 3 + k); P[i + 2] = base[i + 2] + f * 0.035 * Math.cos(t * 0.8 + y * 2.5 + k * 2); }
        m.geometry.attributes.position.needsUpdate = true; }
      for (const p of poissons) { // les poissons tournent autour de l'arène en ondulant ; un clic : ils filent
        const f = p.fuite ? Math.max(0, 1 - (t - p.fuite) / 2) : 0;
        p.ph += dt * (p.v + 1.2 * f) * p.sens / p.R; const a = p.ph;
        const [rx, rz] = g.userData.portrait ? [p.R * 0.58, p.R * 1.2] : [p.R, p.R * 0.75];
        p.o.position.set(Math.cos(a) * rx, p.y + 0.04 * Math.sin(t * 1.3 + p.R * 5), -0.15 + Math.sin(a) * rz);
        const dx = -Math.sin(a) * rx * p.sens, dz = Math.cos(a) * rz * p.sens; p.o.rotation.set(0, Math.atan2(-dz, dx), 0.08 * Math.sin(t * 2));
        p.q.rotation.y = Math.sin(t * (8 + 14 * f)) * 0.45; }
      for (const r of rayons) { r.material.opacity = 0.06 + 0.05 * Math.sin(t * 0.6 + r.userData.ph); r.rotation.z = -0.35 + 0.06 * Math.sin(t * 0.3 + r.userData.ph); }
      bullesC.maj(dt, t);
    };
  },

  gateau(g, s) {
    // Bougies torsadées aux flammes qui vacillent (lumière chaude), cupcake, macarons, fraise, cerises, sucette, chocolat
    const bougies = [[-0.86, -0.4, [-0.56, -0.62]], [-0.64, -0.64, [-0.24, -0.8]], [0.64, -0.64, [0.24, -0.8]], [0.86, -0.4, [0.56, -0.62]]].map(([x, z, tel], k) => {
      const b = poser(g, s, 'bougie' + k, x, z, k * 1.3, 'tremble', 'soie', { tel }); const f = N(b, 'flamme' + k); f.userData.halo = halo(f, 0xffb347, 0.09, 0.016); b.userData.clic.surClic = () => { f.userData.souffle = performance.now() / 1000; }; return f; });
    poser(g, s, 'cupcake', -0.86, -0.1, 0.3, 'saut', 'soie', { tel: [-0.52, 0.72] });
    poser(g, s, 'macarons', 0.86, -0.12, 0.8, 'saut', 'soie', { tel: [0.52, 0.72] });
    poser(g, s, 'fraise', 0.8, 0.4, 2.1, 'saut', 'caoutchouc', { tel: [0, -0.84] });
    poser(g, s, 'cerises', -0.8, 0.44, 0.6, 'saut', 'caoutchouc', { tel: 'cache' });
    poser(g, s, 'sucette', -0.9, 0.16, 1.9, 'toupie', 'plastique', { tel: 'cache' });
    poser(g, s, 'chocolat', 0.84, 0.14, -0.4, 'tremble', 'papier', { tel: 'cache' });
    const sucre = outils.nuage(g, 60, 0xffffff, 0.01, [-0.9, 0.9, 0.05, 0.5, -0.8, 0.3], { opacite: 0.6, maj: outils.flotte });
    lumiereVers(null, 0xffb050, 0.5, new THREE.Vector3(0, 0.35, -0.95), 2.6);
    return (t) => {
      bougies.forEach((f, k) => { const sf = f.userData.souffle ? t - f.userData.souffle : 9; const ok = sf > 1.6 ? 1 : sf < 0.15 ? 1 - sf / 0.15 : (sf - 1.2) / 0.4;
        const v = Math.max(0, Math.min(1, ok)); f.scale.set(v * (1 + 0.1 * bruit(t, k)), v * (1 + 0.2 * bruit(t * 1.2, k + 4)), v * (1 + 0.1 * bruit(t, k + 2))); f.rotation.z = 0.08 * bruit(t * 0.5, k * 3); f.userData.halo.material.opacity = v * (0.5 + 0.08 * bruit(t, k + 9)); });
      lumiere.intensity = (0.5 + 0.08 * bruit(t, 7)) * (outils.intensiteLumiere ?? 1);
      sucre.material.uniforms.opacite.value = 0.5 + 0.3 * Math.sin(t * 2.3);
    };
  },

  volcan(g, s) {
    // Volcan qui fume et entre en éruption, mare de lave à croûte qui dérive, rochers fendus au cœur de braise, obsidienne, fumerolles
    const vo = poser(g, s, 'volcan', -0.86, -0.44, 0.4, 'tremble', 'pierre', { echelle: 0.6, tel: [-0.52, -0.68, 0.4, 0, 0.45] });
    const laveV = propreMateriau(N(vo, 'lave')), coulees = propreMateriau(N(vo, 'coulees'));
    const panache = emetteur(g, N(vo, 'emet_panache'), { n: 50, tex: 'fumee', c0: 0x8a7a72, c1: 0x2c2624, taux: 4, vie: [4, 6], taille: [0.1, 0.55], vitesse: [0.02, 0.12, 0.01], alea: 0.03, ecart: 0.03, monte: 0.01, vent: 0.03, opacite: 0.4, tourne: 0.3, sortie: 1.4 });
    const jets = emetteur(g, N(vo, 'emet_panache'), { n: 80, tex: 'rond', c0: 0xffe08a, c1: 0xff3a0a, vie: [0.8, 1.6], taille: [0.025, 0.008], alea: 0.18, ecart: 0.02, monte: -0.9, freine: 0.2, opacite: 1, additif: true, scintille: true });
    let eruption = -9, prochaine = 6;
    const eruption_ = () => { eruption = performance.now() / 1000; jets.rafale(45, () => [0, 0.55 + Math.random() * 0.3, 0]); panache.rafale(8); };
    vo.userData.clic.surClic = eruption_;
    const mare = poser(g, s, 'mare', 0.9, -0.5, 0.3, 'tremble', 'pierre', { tel: [0.5, -0.7, 0.3, 0, 0.7] });
    const laveM = propreMateriau(N(mare, 'lave_flaque')), croute = N(mare, 'croute');
    const plops = emetteur(g, N(mare, 'emet_bulles_lave'), { n: 30, tex: 'rond', c0: 0xffc060, c1: 0xff2a00, taux: 3, vie: [0.4, 0.9], taille: [0.01, 0.035], vitesse: [0, 0.05, 0], alea: 0.02, ecart: 0.12, opacite: 0.8, additif: true });
    const braises = [[0.9, 0.16, [0.2, -0.8]], [-0.86, 0.08, [-0.22, -0.8]], [0.64, -0.64, 'cache'], [-0.78, 0.5, [0.5, 0.74]]].map(([x, z, tel], k) => propreMateriau(N(poser(g, s, 'rocher' + k, x, z, k * 1.7, 'saut', 'pierre', { tel }), 'braise' + k)));
    poser(g, s, 'obsidienne', 0.78, 0.42, 0.5, 'tremble', 'verre', { tel: [-0.52, 0.74] });
    const fum = [[-0.62, -0.7, [0, -0.84]], [0.96, -0.12, 'cache']].map(([x, z, tel], k) => emetteur(g, N(poser(g, s, 'fumerolle' + k, x, z, k, 'tremble', 'pierre', { tel }), 'emet_fumerolle' + k),
      { n: 24, tex: 'fumee', c0: 0xfff6d8, c1: 0xcfc6b0, taux: 3, vie: [1.8, 2.6], taille: [0.03, 0.16], vitesse: [0, 0.1, 0], alea: 0.015, ecart: 0.01, vent: 0.02, opacite: 0.22, sortie: 1.6 }));
    outils.nuage(g, 70, 0xff8a3a, 0.018, [-1.1, 1.1, 0.0, 0.7, -0.9, 0.2], { opacite: 1, maj: outils.monte(0.1) });
    lumiereVers(N(vo, 'emet_lueur'), 0xff6a20, 0.9, null, 2.2);
    return (t, dt) => {
      prochaine -= dt; if (prochaine <= 0) { prochaine = 9 + Math.random() * 6; eruption_(); }
      const e = Math.max(0, 1 - (t - eruption) / 2.5);
      eclat(laveV, 1.2 + 0.3 * Math.sin(t * 2.1) + 1.5 * e); eclat(coulees, 1.0 + 0.25 * Math.sin(t * 1.4 + 1) + 0.8 * e);
      eclat(laveM, 1.1 + 0.25 * Math.sin(t * 1.7)); croute.rotation.y = t * 0.03; croute.position.x = 0.01 * Math.sin(t * 0.2);
      braises.forEach((b, k) => eclat(b, 0.8 + 0.8 * (0.5 + 0.5 * Math.sin(t * (0.9 + 0.2 * k) + k * 2))));
      lumiere.intensity = (0.9 + 0.15 * bruit(t * 0.4, 1) + 0.9 * e) * (outils.intensiteLumiere ?? 1);
      panache.taux = 4 + 10 * e; panache.maj(dt, t); jets.maj(dt, t); plops.maj(dt, t); fum.forEach(f => f.maj(dt, t));
    };
  },
};

// Une seule lumière ponctuelle pour le décor (lueur des flammes, des bougies, de la lave) ; éteinte (invisible) pour les autres thèmes.
// Pas d'ombre (coût) ; en mode sûr (téléphones fragiles), pas de lumière du tout.
function lumiereVers(noeud, couleur = 0xffffff, intensite = 0, pos = null, distance = 1.4) {
  if (!lumiere) return;
  lumiere.userData.suit = noeud; lumiere.userData.pos = pos; lumiere.color.setHex(couleur); lumiere.intensity = intensite; lumiere.distance = distance;
  lumiere.userData.theme = intensite > 0;
}

// ---------------------------------------------------------------- chargement et affichage
const chargeur = new GLTFLoader();
function charger(id) {
  return (fichiers[id] ||= chargeur.loadAsync(`assets/modeles/decor-${id}.glb?v=${V}`).then(gl => gl.scene).catch(() => null));
}
// Affiche le décor Blender du thème (le charge s'il ne l'est pas) ; rend vrai s'il est prêt
export function decorTerrain(id) {
  actif = id;
  for (const [k, g] of Object.entries(groupes)) g.visible = k === id && !globalThis.__DECOR_TERRAINS_V1;
  if (!outils?.scene || !THEMES_V3.includes(id) || globalThis.__DECOR_TERRAINS_V1) { if (lumiere) lumiere.visible = false; return false; }
  if (!lumiere) { lumiere = new THREE.PointLight(0xffffff, 0, 1.4, 1.6); lumiere.visible = false; if (!MODE_SUR) outils.scene.add(lumiere); } // mode sûr : la lumière existe (les animations la règlent) mais n'est pas dans la scène
  if (!groupes[id]) {
    charger(id).then(scn => {
      if (!scn || groupes[id]) return;
      const g = new THREE.Group(); g.position.y = outils.DESSUS_TABLE; g.name = 'decor-' + id;
      racines = []; g.userData.portrait = portrait();
      vies[id] = CONSTRUIRE[id](g, scn); g.userData.racines = racines; g.userData.lumiere = lumiere && { couleur: lumiere.color.getHex(), i: lumiere.intensity, suit: lumiere.userData.suit, pos: lumiere.userData.pos, d: lumiere.distance, on: lumiere.userData.theme };
      outils.scene.add(g); groupes[id] = g;
      decorTerrain(actif); // si on a changé de thème pendant le chargement
    });
    if (lumiere) lumiere.visible = false;
    return false;
  }
  const L = groupes[id].userData.lumiere;
  if (lumiere && L) { lumiere.color.setHex(L.couleur); lumiere.intensity = L.i; lumiere.distance = L.d; lumiere.userData.suit = L.suit; lumiere.userData.pos = L.pos; lumiere.visible = !!L.on; }
  return true;
}
const vL = new THREE.Vector3();
export function animerDecorTerrain(t, dt, camera) {
  const g = groupes[actif]; if (!g || !g.visible) return;
  const pt = portrait(); if (pt !== g.userData.portrait) { g.userData.portrait = pt; g.userData.racines.forEach(o => placer(o, pt)); } // téléphone tourné / fenêtre redimensionnée
  const ech = innerHeight * Math.min(2, devicePixelRatio || 1) / 2 / Math.tan(((camera?.fov || 40) * Math.PI) / 360); // particules : taille réelle à l'écran
  for (const o of g.children) { if (o.userData.maj) o.userData.maj(dt, t); if (o.material?.userData?.points) o.material.uniforms.echelle.value = ech; }
  if (lumiere?.visible) { const s = lumiere.userData.suit; if (s) { s.getWorldPosition(vL); lumiere.position.copy(vL); } else if (lumiere.userData.pos) lumiere.position.copy(lumiere.userData.pos); }
  vies[actif]?.(t, dt);
}
