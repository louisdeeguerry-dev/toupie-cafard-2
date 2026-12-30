// « PARTIE TROUVÉE » (30/12, Louis : « une toupie qui passe devant l'écran, limite avec des flammes ») : la vraie toupie du joueur fonce
// vers l'écran, frôle la caméra et sort à droite en laissant une traînée de feu, qui découvre le fond de l'écran (textes et boutons : à l'appelant).
//   preparerPartieTrouvee({ toupie, reduire })            pendant la recherche : modèles, shaders et textures prêts d'avance (facultatif, conseillé)
//   jouerPartieTrouvee(conteneur, { toupie, reduire })    → { fini: Promise, arreter() } ; toupie = { equipe, nivPieces, skins }
//   oublierPartieTrouvee()                                recherche annulée : rend la mémoire
// conteneur : élément positionné (relative, absolute ou fixed) ; le décor s'y met en premier enfant, sous le reste, sans gêner les clics.
// fini : le passage est terminé (1,25 s) → montrer le texte et les boutons. arreter() : retire et libère tout.
// Coût : tout le mouvement du feu et des étincelles est calculé par la carte graphique (rien à mettre à jour par grain). Le contexte 3D n'existe que
// pendant la recherche et l'animation ; les braises qui restent ensuite sont en CSS (aucun dessin 3D).
import * as THREE from 'three';
import { creerToupie, libererToupie, chargerModeles, modelesEquipe } from './topMesh.js';
import { DEPART } from './data/pieces.js';
import { sfx } from './audio.js';

const FIN = 1.25, EXTINCTION = 2.0; // secondes : passage terminé ; feu éteint, contexte 3D rendu
const PASSAGE = 0.86; // la toupie est au plus près de la caméra
const ATTENTE_MAX = 500; // ms : pas prête à temps → simple fondu
const ROTATION = 75; // rad/s, dans le sens du jeu (+Y)
const TACTILE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const calme = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
const attendre = ms => new Promise(f => setTimeout(f, ms)); // (pas requestAnimationFrame : arrêté quand l'onglet est caché)

const BRUIT = `float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n2(p)*.55+n2(p*2.1+7.)*.3+n2(p*4.3+3.)*.15;}
vec3 feu(float h){return h<.33?mix(vec3(.16,.03,.34),vec3(.72,.12,.22),h/.33):h<.66?mix(vec3(.72,.12,.22),vec3(1.,.47,.08),(h-.33)/.33):mix(vec3(1.,.47,.08),vec3(1.,.93,.66),(h-.66)/.34);}
vec4 lueur(vec3 c,float a){c*=a;return vec4(c,min(1.,max(c.r,max(c.g,c.b))));}`; // violet → rouge → orange → or
const additif = o => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
  blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, ...o });

// ---------------------------------------------------------------- Trajet : du fond à gauche, virage à droite au ras de la caméra (repère de la caméra, en mètres)
function trajet(aspect) {
  const k = Math.max(0.27, Math.min(1, aspect / 1.55)), z = aspect > 1 ? -0.155 : -0.2, V = (x, y, z) => new THREE.Vector3(x, y, z); // k : trajet resserré en portrait ; z : distance au plus près
  const c = new THREE.CatmullRomCurve3([V(-0.74 * k, 0.4, -1.8), V(-0.52 * k, 0.28, -1.3), V(-0.25 * k, 0.12, -0.8), V(-0.075 * k, 0.012, -0.4), V(0.002, -0.022, z), V(0.15, -0.03, -0.085), V(0.42, -0.02, 0.02)], false, 'centripetal');
  c.arcLengthDivisions = 300;
  const L = c.getLength(), proche = 1 - 0.5 / L; // au plus près : une demi-longueur de bras avant la sortie
  // Avance presque régulière : c'est la perspective qui fait l'accélération à l'écran ; léger ralenti au plus près, pour voir la toupie
  const cles = [[0, 0], [0.45, 0.42], [PASSAGE - 0.14, proche - 0.1], [PASSAGE + 0.05, proche + 0.02], [1.06, 1]];
  const u = t => { for (let i = 1; i < cles.length; i++) if (t <= cles[i][0]) { const [a, p] = cles[i - 1], [b, q] = cles[i]; return p + (q - p) * Math.max(0, (t - a) / (b - a)); } return 1; };
  const lisse = t => (u(t - 0.05) + u(t - 0.025) + u(t) + u(t + 0.025) + u(t + 0.05)) / 5;
  return { L, pos: t => c.getPointAt(Math.min(1, Math.max(0, lisse(t)))), tan: t => c.getTangentAt(Math.min(1, Math.max(0, lisse(t)))), u: lisse };
}
// Inclinaison : la toupie penche vers l'intérieur de son virage, comme une moto (tan = accélération latérale / pesanteur, bornée), et un peu vers l'avant
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
function axe(tr, t, sortie = new THREE.Vector3()) {
  const e = 0.07;
  _a.copy(tr.tan(t + e)).sub(_b.copy(tr.tan(t - e))); _a.y = 0;
  const tg = tr.tan(t); tg.y = 0; tg.normalize(); _a.addScaledVector(tg, -_a.dot(tg));
  const pench = Math.min(0.6, _a.length() * 0.6); if (_a.lengthSq() > 1e-9) _a.setLength(pench);
  return sortie.set(_a.x + tg.x * 0.12, 1, _a.z + 0.38).normalize();
}

// ---------------------------------------------------------------- Le feu : un ruban posé sur le trajet ; chaque point sait à quel instant la toupie est passée
function ruban(tr, uT) {
  const N = 150, B = 8, // B bandes en largeur : sans elles le dessin du feu zigzague là où le ruban s'élargit vite
     pos = [], cote = [], inf = [], idx = [], c = new THREE.Vector3(), w = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1) * 1.0, p = tr.pos(t), d = tr.tan(t), l = tr.u(t) * tr.L;
    // Largeur du ruban : face à la caméra ; quand il file droit vers elle, il garde l'orientation précédente (sinon il se vrille)
    w.crossVectors(d, p).divideScalar(p.length()); if (!i) c.copy(w); else c.addScaledVector(w, (w.dot(c) < 0 ? -1 : 1) * 0.12 * w.length());
    c.addScaledVector(d, -c.dot(d)).normalize();
    for (let b = 0; b <= B; b++) { const v = b / B * 2 - 1; pos.push(p.x, p.y, p.z); cote.push(c.x, c.y, c.z); inf.push(v, t, l); }
    if (i) for (let b = 0; b < B; b++) { const k = i * (B + 1) + b, a = k - B - 1; idx.push(a, a + 1, k, a + 1, k + 1, k); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('cote', new THREE.Float32BufferAttribute(cote, 3)); g.setAttribute('info', new THREE.Float32BufferAttribute(inf, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, additif({ depthTest: true, uniforms: { uT },
    vertexShader: `attribute vec3 cote,info;uniform float uT;varying vec3 vI;varying float vA,vZ;
void main(){float a=max(0.,uT-info.y);vec3 p=position;float l=(.03+.075*(1.-exp(-a*3.)))*smoothstep(-.004,.05,a);p+=cote*info.x*l;p.y+=a*a*.09;
vI=info;vA=uT-info.y;vZ=-p.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `varying vec3 vI;varying float vA,vZ;${BRUIT}
void main(){if(vA<0.)discard;float v=abs(vI.x),a=vA;vec2 q=vec2(vI.z*11.+a*2.6,vI.x*1.7);float n=fbm(q+vec2(0.,-a*1.2)),n1=n2(vec2(vI.z*30.+a*5.,vI.x*4.));
float bord=1.-smoothstep(.1,1.,v+(n-.5)*1.1);float vie=exp(-a*4.);float f=bord*(.62+.6*vie)-(n*.7+n1*.3)*(.42+a*1.5);
f=clamp(f*1.7,0.,1.);float lang=smoothstep(.3,.72,fbm(vec2(vI.z*7.+a*4.,vI.x*3.2+3.))),h=clamp(bord*(.3+.5*vie)*(.55+.6*lang)+.22*vie*(1.-v),0.,.97)*(.45+.55*f);float pres=smoothstep(.05,.15,vZ);
float traine=bord*n*exp(-a*2.2)*.22;gl_FragColor=lueur(feu(h),f*(.42+.72*vie)*pres)+lueur(vec3(.42,.12,.75),traine*pres);gl_FragColor.rgb*=.92;}` }));
  m.frustumCulled = false; m.renderOrder = 2; return m;
}
// Couronne de feu : langues entraînées par la rotation, en retard sur elle (elles tournent avec la toupie, et traînent derrière)
function collerette(uT, uF) {
  const g = new THREE.RingGeometry(0.6, 1.75, 48, 1); g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, additif({ uniforms: { uT, uF }, vertexShader: `varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 vP;uniform float uT,uF;${BRUIT}
void main(){float r=length(vP),k=(r-.6)/1.15,a=-atan(vP.y,vP.x)+k*1.5;vec2 c=vec2(cos(a),sin(a));float n=fbm(c*2.6+vec2(uT*2.5,-uT*3.1)),l=.5+.5*sin(a*5.+n*5.);
float f=smoothstep(0.,.3,k)*(1.-smoothstep(.25+.5*n,1.,k))*(.25+.75*l)*uF;gl_FragColor=lueur(feu(clamp(1.05-k*.85,0.,1.)),f*.62);}` }));
  m.renderOrder = 3; return m;
}
// Étincelles : arrachées au bord de la couronne, elles partent dans le sens où il tourne ; traits étirés par leur vitesse
function etincelles(tr, uT, uAsp, rayon, n) {
  const g = new THREE.InstancedBufferGeometry(); g.setIndex([0, 1, 2, 2, 1, 3]);
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0], 3));
  const P = [], V = [], I = [], q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), r = new THREE.Vector3(), v = new THREE.Vector3(), up = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const t = 0.12 + 0.9 * Math.pow((i + Math.random()) / n, 0.8), a = Math.random() * 6.283, s = 0.35 + Math.random() * 0.75;
    q.setFromUnitVectors(Y, axe(tr, t, up)); r.set(Math.cos(a), 0, Math.sin(a)); v.set(r.z, 0.1 + Math.random() * 0.35, -r.x).multiplyScalar(s).applyQuaternion(q); // vitesse du bord : ω × r
    r.multiplyScalar(rayon).applyQuaternion(q).add(tr.pos(t)); v.addScaledVector(tr.tan(t), 0.5);
    P.push(r.x, r.y, r.z); V.push(v.x, v.y, v.z); I.push(t, 0.3 + Math.random() * 0.5, 0.0007 + Math.random() * 0.0011);
  }
  for (const [nom, l] of [['p0', P], ['v0', V], ['i0', I]]) g.setAttribute(nom, new THREE.InstancedBufferAttribute(new Float32Array(l), 3));
  const m = new THREE.Mesh(g, additif({ uniforms: { uT, uAsp }, vertexShader: `attribute vec3 p0,v0,i0;uniform float uT,uAsp;varying float vK;varying vec2 vU;
vec3 ou(float a){return p0+v0*(1.-exp(-a*1.6))/1.6+vec3(0.,-.9*a*a,0.);}
void main(){float a=uT-i0.x;vK=1.-a/i0.y;vU=position.xy;vec3 b=ou(a),c=ou(max(0.,a-.028));if(a<0.||vK<0.||b.z>-.17||c.z>-.17){gl_Position=vec4(2.,2.,2.,1.);return;}
vec4 B=projectionMatrix*vec4(b,1.),C=projectionMatrix*vec4(c,1.);vec2 d=(B.xy/B.w-C.xy/C.w)*vec2(uAsp,1.);d=length(d)<1e-4?vec2(1.,0.):normalize(d);
vec4 q=mix(C,B,position.x);float e=max(i0.z*2.4,.0022*q.w);q.xy+=vec2(-d.y/uAsp,d.x)*position.y*e;gl_Position=q;}`,
    fragmentShader: `varying float vK;varying vec2 vU;${BRUIT}void main(){float f=(1.-vU.y*vU.y)*(.15+.85*vU.x)*smoothstep(0.,.35,vK);gl_FragColor=lueur(feu(.5+.5*vK),f);}` }));
  m.frustumCulled = false; m.renderOrder = 4; return m;
}
// Un seul éclat, au passage : lueur ronde et onde qui s'ouvre
function eclat(uT, uAsp, uC) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), additif({ depthTest: false, uniforms: { uT, uAsp, uC }, vertexShader: `varying vec2 vP;void main(){vP=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `varying vec2 vP;uniform float uT,uAsp;uniform vec2 uC;${BRUIT}void main(){float a=uT-${(PASSAGE - 0.07).toFixed(3)};if(a<0.)discard;vec2 d=(vP-uC)*vec2(uAsp,1.);float r=length(d),i=smoothstep(0.,.07,a)*exp(-a*6.5);
float o=exp(-pow((r-a*3.4)*7.,2.))*exp(-a*5.)*.4*smoothstep(.03,.1,a);gl_FragColor=lueur(mix(vec3(1.,.8,.45),vec3(.75,.2,.55),smoothstep(0.,1.5,r)),i*.62*exp(-r*1.5))+lueur(vec3(1.,.55,.15),o);}` }));
  m.frustumCulled = false; m.renderOrder = 5; return m;
}
// Reflets : petit studio aux couleurs du jeu (nuit violette, bandeaux orange et or)
function reflets() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'), f = x.createLinearGradient(0, 0, 0, 128);
  f.addColorStop(0, '#cbb9ff'); f.addColorStop(0.35, '#6d4bb0'); f.addColorStop(0.55, '#3a2230'); f.addColorStop(1, '#7a3410'); x.fillStyle = f; x.fillRect(0, 0, 256, 128);
  for (const [X, Y, l, h, k] of [[20, 14, 46, 26, '#fff6e2'], [120, 24, 60, 14, '#ffd9a0'], [200, 10, 34, 34, '#ffffff'], [90, 84, 90, 14, '#ff8a2a']]) { x.fillStyle = k; x.fillRect(X, Y, l, h); }
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------------------------------------------------------------- Préparation (une seule à la fois)
let P = null;
const cle = j => JSON.stringify([j.equipe, j.nivPieces || {}, j.skins || []]);
const joueur = t => ({ equipe: { ...DEPART, ...(t?.equipe || {}) }, nivPieces: t?.nivPieces || {}, skins: t?.skins });
// Les matières et textures des pièces sont partagées avec le jeu : on note ce que NOTRE rendu y accroche, pour le retirer à la fin (sinon chaque recherche laisserait des restes)
function noter(p, f) {
  const proto = THREE.EventDispatcher.prototype, avant = proto.addEventListener;
  proto.addEventListener = function (t, e) { if (t === 'dispose') p.ecoutes.push([this, e]); return avant.call(this, t, e); };
  try { return f(); } finally { proto.addEventListener = avant; }
}
function liberer(p) {
  if (!p || p.libre) return; p.libre = true; if (P === p) P = null;
  try {
    if (p.toupie) libererToupie(p.toupie);
    p.scene?.traverse(o => { if (o.isMesh && o.material.isShaderMaterial) { o.geometry.dispose(); o.material.dispose(); } });
    p.env?.dispose(); p.coulisse?.remove();
    for (const [o, e] of p.ecoutes) o.removeEventListener('dispose', e);
    p.ecoutes.length = 0;
    if (p.rendu) { p.rendu.dispose(); p.rendu.forceContextLoss(); p.rendu.domElement.remove(); }
  } catch (e) { console.warn('partie trouvée : libération', e); }
}
function dimensionner(p, L, H) {
  p.rendu.setPixelRatio(Math.min(TACTILE ? 1.5 : 1.75, devicePixelRatio || 1) * p.finesse); p.rendu.setSize(L, H, false);
  const a = L / H; p.cam.aspect = a; p.cam.updateProjectionMatrix(); p.uAsp.value = a;
  if (p.aspect && Math.abs(p.aspect - a) < 0.02) return;
  p.aspect = a; p.tr = trajet(a);
  for (const o of p.effets) { p.scene.remove(o); o.geometry.dispose(); o.material.dispose(); }
  p.effets = [ruban(p.tr, p.uT), etincelles(p.tr, p.uT, p.uAsp, p.rayon * 0.95, TACTILE ? 110 : 170)]; p.scene.add(...p.effets);
}
function dessiner(p, t) {
  p.uT.value = t;
  if (t < PASSAGE + 0.06) { const c = _c.copy(p.tr.pos(t)).project(p.cam); p.uC.value.set(Math.max(-0.9, Math.min(0.9, c.x)), Math.max(-0.9, Math.min(0.9, c.y))); } // l'éclat naît sur la toupie
  const vue = t < 1.06, g = p.porte; g.visible = vue;
  if (vue) {
    g.position.copy(p.tr.pos(t)); g.quaternion.setFromUnitVectors(Y, axe(p.tr, t, _u));
    p.toupie.rotor.rotation.y = t * ROTATION; p.feu.rotation.y = t * 17; p.uF.value = Math.min(1, t * 4);
    p.toupie.rotor.traverse(o => { if (o.userData.fixe) o.rotation.y = -p.toupie.rotor.rotation.y * 0.97; });
    p.lampe.position.copy(g.position); p.lampe.position.y += 0.03; p.lampe.position.z += 0.09;
  }
  const s = t > PASSAGE - 0.05 ? Math.exp(-(t - PASSAGE + 0.05) * 9) * 0.012 : 0; // souffle du passage : la caméra tressaille une fois
  p.cam.rotation.set(s * Math.sin(t * 60), s * Math.cos(t * 47), s * 1.5 * Math.sin(t * 38));
  noter(p, () => p.rendu.render(p.scene, p.cam));
}
const Y = new THREE.Vector3(0, 1, 0), _u = new THREE.Vector3(), _c = new THREE.Vector3();
async function construire(p, j) {
  await chargerModeles(modelesEquipe(j.equipe)); if (p.libre) return;
  await attendre(16); if (p.libre) return;
  const r = p.rendu = new THREE.WebGLRenderer({ alpha: true, antialias: !TACTILE, powerPreference: 'high-performance' });
  r.debug.checkShaderErrors = !!globalThis.__VERIF_SHADERS; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.95; r.setClearColor(0, 0);
  r.domElement.addEventListener('webglcontextlost', () => { p.perdu = true; });
  const sc = p.scene = new THREE.Scene(); p.cam = new THREE.PerspectiveCamera(42, 1, 0.02, 8);
  p.env = reflets(); sc.environment = p.env; sc.environmentIntensity = 0.9;
  const cle3 = new THREE.DirectionalLight(0xffe6c4, 2.6); cle3.position.set(-0.5, 1, 0.8); sc.add(cle3);
  p.lampe = new THREE.PointLight(0xff7a22, 0.045, 0.5); sc.add(p.lampe); // le feu éclaire la toupie
  p.uT = { value: -1 }; p.uF = { value: 0 }; p.uAsp = { value: 1 }; p.uC = { value: new THREE.Vector2() };
  p.toupie = creerToupie(j.equipe, j.nivPieces, j.skins);
  const b = new THREE.Box3().setFromObject(p.toupie.parts.couronne), b2 = new THREE.Box3().setFromObject(p.toupie.racine);
  p.rayon = Math.min(0.075, Math.max(0.026, b.isEmpty() ? 0.04 : Math.max(b.max.x, b.max.z, -b.min.x, -b.min.z)));
  p.porte = new THREE.Group(); p.toupie.racine.position.y = -(b2.min.y + b2.max.y) / 2; p.porte.add(p.toupie.racine); sc.add(p.porte);
  p.feu = collerette(p.uT, p.uF); p.feu.scale.setScalar(p.rayon * 0.92); p.feu.position.y = b.isEmpty() ? 0 : (b.min.y + b.max.y) / 2 + p.toupie.racine.position.y; p.porte.add(p.feu);
  p.effets = []; sc.add(eclat(p.uT, p.uAsp, p.uC));
  dimensionner(p, innerWidth, innerHeight);
  await attendre(16); if (p.libre) return;
  p.porte.position.set(0, 0, -0.4); p.cam.updateMatrixWorld();
  await noter(p, () => r.compileAsync(sc, p.cam)); if (p.libre) return;
  // Premiers dessins (textures et formes envoyées à la carte graphique), une pièce à la fois pour ne pas figer l'écran de recherche
  const parts = Object.values(p.toupie.parts); parts.forEach(o => { o.visible = false; });
  for (const o of parts) { o.visible = true; dessiner(p, 0.6); await attendre(24); if (p.libre) return; }
  // Appareil lent : image un peu moins fine plutôt que saccadée (temps mesuré sur l'instant le plus chargé)
  const gl = r.getContext(), px = new Uint8Array(4), mesure = () => { const t0 = performance.now(); dessiner(p, PASSAGE); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t0; };
  mesure(); await attendre(24); if (p.libre) return;
  // Répétition générale à peine visible (opacité 0,4 %) : le navigateur prépare aussi l'affichage de la surface 3D et du voile (jusqu'à 350 ms la première fois)
  style(); p.coulisse = document.createElement('div'); p.coulisse.className = 'pt3d pt3d-coulisse'; p.coulisse.innerHTML = '<div class="pt3d-voile"></div>'; p.coulisse.append(r.domElement); document.body.append(p.coulisse);
  for (const t of [0.2, 0.5, 0.75, PASSAGE, 0.95, 1.1, 1.6]) { dessiner(p, t); await attendre(40); if (p.libre) return; }
  p.temps = Math.min(mesure(), mesure()); if (p.temps > 9) p.finesse = p.temps > 16 ? 0.55 : 0.75;
  p.coulisse.remove(); p.pret = true;
}
export function preparerPartieTrouvee({ toupie, reduire = false } = {}) {
  if (reduire || calme?.matches) return Promise.resolve();
  const j = joueur(toupie), k = cle(j);
  if (P?.k === k && !P.perdu) return P.promesse;
  liberer(P);
  const p = P = { k, ecoutes: [], finesse: 1 };
  p.promesse = construire(p, j).catch(e => { console.warn('partie trouvée : préparation', e); liberer(p); });
  return p.promesse;
}
export function oublierPartieTrouvee() { liberer(P); }

// ---------------------------------------------------------------- Décor qui reste : voile nuit et braises (CSS seul)
const STYLE = `.pt3d{position:absolute;inset:0;overflow:hidden;pointer-events:none;contain:strict}
.pt3d-coulisse{position:fixed;opacity:.004;z-index:2147483000}
.pt3d canvas{position:absolute;inset:0;width:100%;height:100%}
.pt3d-voile{position:absolute;inset:0;opacity:.004;will-change:opacity;transition:opacity .45s ease-out;background:radial-gradient(120% 60% at 50% 112%,rgba(255,122,34,.5),rgba(190,52,60,.22) 45%,transparent 75%),radial-gradient(90% 80% at 50% 45%,rgba(30,14,52,.9),rgba(12,6,24,.96))}
.pt3d-voile.vu{opacity:1}
.pt3d i{position:absolute;bottom:-3%;width:var(--g);height:var(--g);border-radius:50%;background:radial-gradient(circle,#ffe6a8 0 22%,#ff8a1f 45%,rgba(255,90,20,0) 72%);opacity:0;animation:pt3dMonte var(--d) linear var(--r) infinite}
@keyframes pt3dMonte{0%{transform:translate3d(0,0,0);opacity:0}12%{opacity:.85}60%{opacity:.5}100%{transform:translate3d(var(--x),-62vh,0) scale(.35);opacity:0}}
@media (prefers-reduced-motion:reduce){.pt3d i{display:none}}`;
function style() { if (document.getElementById('pt3dStyle')) return; const s = document.createElement('style'); s.id = 'pt3dStyle'; s.textContent = STYLE; document.head.append(s); }
function braises(el) {
  for (let k = 0, n = TACTILE ? 10 : 16; k < n; k++) {
    const i = document.createElement('i'), x = (k + Math.random()) / n * 100, bord = Math.abs(x - 50) / 50; // plus grosses sur les côtés : le centre reste lisible
    i.style.cssText = `left:${x.toFixed(1)}%;--g:${(5 + 7 * bord * Math.random() + 2).toFixed(1)}px;--d:${(4 + Math.random() * 4).toFixed(2)}s;--r:${(Math.random() * 5).toFixed(2)}s;--x:${(Math.random() * 90 - 45).toFixed(0)}px`;
    el.append(i);
  }
}

export function jouerPartieTrouvee(conteneur, { toupie, reduire = false } = {}) {
  style();
  const el = document.createElement('div'), voile = document.createElement('div'); el.className = 'pt3d'; el.setAttribute('aria-hidden', 'true'); voile.className = 'pt3d-voile'; el.append(voile); conteneur.prepend(el);
  const simple = reduire || !!calme?.matches;
  let resoudre, arrete = false, p = null, img = 0, montre = false; const minuteurs = [];
  const fini = new Promise(f => { resoudre = f; }), plusTard = (f, ms) => minuteurs.push(setTimeout(f, ms));
  const devoiler = () => { if (!montre && !arrete) { montre = true; void voile.offsetWidth; voile.classList.add('vu'); voile.style.opacity = ''; } };
  const finPassage = () => { devoiler(); resoudre(); };
  const eteindre = () => { cancelAnimationFrame(img); liberer(p); p = null; if (!arrete && !simple && !el.querySelector('i')) braises(el); };
  const arreter = () => { if (arrete) return; arrete = true; minuteurs.forEach(clearTimeout); cancelAnimationFrame(img); liberer(p); p = null; el.remove(); resoudre(); };
  const fondu = () => { devoiler(); plusTard(finPassage, 450); plusTard(eteindre, 500); };
  if (simple) { oublierPartieTrouvee(); fondu(); sfx.partieTrouvee?.(0); return { fini, arreter }; }

  preparerPartieTrouvee({ toupie });
  p = P; const mien = p;
  Promise.race([mien.promesse, attendre(ATTENTE_MAX)]).then(() => {
    if (arrete) return;
    if (!mien.pret || mien.perdu || mien.libre) { fondu(); sfx.partieTrouvee?.(0); return; }
    P = null; // cette préparation est consommée
    el.append(mien.rendu.domElement);
    let L = 0, H = 0, t = 0, avant = 0, attente = 4; // les premières images servent à peindre le voile et la surface 3D (mesuré : jusqu'à 190 ms) : la toupie ne part qu'ensuite
    const image = now => {
      if (arrete || mien.libre) return;
      if (mien.perdu) { finPassage(); eteindre(); return; }
      if (attente > 0) { if (!--attente) sfx.partieTrouvee?.(PASSAGE); } else if (avant) t += Math.min(0.034, (now - avant) / 1000);
      avant = now; // image en retard : la toupie ralentit un peu au lieu de sauter
      const l = el.clientWidth || innerWidth, h = el.clientHeight || innerHeight;
      if (l !== L || h !== H) { L = l; H = h; dimensionner(mien, L, H); }
      dessiner(mien, t);
      if (!montre) { const k = Math.min(1, Math.max(0, (t - 0.25) / 0.5)); voile.style.opacity = Math.max(0.004, k * (2 - k)).toFixed(3); } // image par image : la fin d'une transition CSS figeait 60 à 100 ms juste au passage
      if (t >= FIN) finPassage();
      if (t >= EXTINCTION) { eteindre(); return; }
      img = requestAnimationFrame(image);
    };
    img = requestAnimationFrame(image);
    // Onglet caché ou téléphone à la traîne : les boutons ne se font jamais attendre
    plusTard(finPassage, 1500); plusTard(eteindre, 3000);
  });
  return { fini, arreter };
}
