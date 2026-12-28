// 28/12 (Louis : « les éclairs ne touchent pas la toupie et sont fixes, j'aimerais une animation plus détaillée ») : éclairs de l'Amplification.
// Un seul maillage et un seul dessin par toupie, créés avec elle ; géométrie et matière partagées par toutes. Rien n'est calculé ni envoyé à chaque
// image à part quelques nombres : c'est la carte graphique qui trace chaque ruban (racine sur la toupie, zigzag qui change sans arrêt).
// Repère : celui de la racine de la toupie, dont l'échelle suit le Diamètre ; le bord réel de la couronne est mesuré à la création.
// Appelé par majCharge (physics.js), chez l'hôte comme chez l'invité, avec le seul nombre de charges. Avant : globalThis.__AMPLI_FX_AVANT_28_12 = true
import * as THREE from 'three';
const N_ARCS = 14, N_GAIN = 6, N_COUP = 16, GAIN_MS = 380, COUP_MS = 420, TOUR = Math.PI * 2;
// Rubans : aK = (sorte, numéro, branche). Sortes : 0 éclair permanent · 1 gain (bord → toupie) · 2 décharge · 3 liseré du bord · 4 onde de la décharge
function geometrie() {
  const pos = [], k = [], idx = [];
  const ruban = (sorte, i, branche, n) => { const b = pos.length / 3; for (let j = 0; j <= n; j++) for (const v of [-1, 1]) { pos.push(j / n, v, 0); k.push(sorte, i, branche); if (j < n && v < 0) { const q = b + 2 * j; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } };
  ruban(3, 0, 0, 72); ruban(4, 0, 0, 72);
  for (let i = 0; i < N_ARCS; i++) { ruban(0, i, 0, 24); ruban(0, i, 1, 10); }
  for (let i = 0; i < N_GAIN; i++) ruban(1, i, 0, 26);
  for (let i = 0; i < N_COUP; i++) { ruban(2, i, 0, 22); ruban(2, i, 1, 10); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(k, 3)); g.setIndex(idx); return g;
}
const VS = /* glsl */`
attribute vec3 aK;
uniform float uT, uN, uR, uH, uTop, uAng, uGain, uCoup, uCoupN; uniform vec3 uBord; // uBord : point du bord touché (x, z) et direction
varying float vV, vA, vChaud;
#define PI2 6.2831853
float h1(float p) { p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h2(float a, float b) { return h1(a * 17.17 + b * 3.71 + 1.3); }
// zigzag : lignes brisées entre des points tirés au hasard, qui glissent vers d'autres points 16 fois par seconde
float zig(float x, float g) { float t = uT * 16., k = mod(floor(t), 977.), u = smoothstep(0., 1., fract(t)), c = floor(x);
  float a = mix(h2(c + g, k), h2(c + g, k + 1.), u), b = mix(h2(c + 1. + g, k), h2(c + 1. + g, k + 1.), u); return mix(a, b, fract(x)) * 2. - 1.; }
vec3 bruit(float s, float g) { return vec3(zig(s * 6., g) + .5 * zig(s * 15., g + 40.), zig(s * 5., g + 80.), zig(s * 7., g + 120.) + .5 * zig(s * 13., g + 160.)); }
vec3 cyl(float r, float a, float y) { return vec3(r * sin(a), y, r * cos(a)); }
float gg, gA, gL; float gS[6]; // tirages de l'éclair en cours
vec3 chemin(float s) {
  float J = .0055, p = sin(3.14159 * s), lib = min(1., s * 2.5); vec3 q;
  if (aK.x < .5) {
    float type = mod(aK.y, 5.), sg = s * gS[4]; p = sin(3.14159 * sg); lib = min(1., sg * 2.5);
    if (type < 1.5 || type > 3.5) q = cyl(mix(.84 * uR, uR * gL, sg), gA - .75 * sg * sg, uH + .016 * p - .006 * sg); // jaillit du bord, couché en arrière par la rotation
    else if (type < 2.5) { q = cyl(uR * (.9 + (gL - 1.) * .95 * p), gA + (.75 + .6 * gS[2]) * sg, uH + .010 * p); lib = p; } // d'un point du bord à un autre
    else if (type < 3.5) { q = cyl(mix(.006, .95 * uR, sg), gA + 1.1 * sg, mix(uTop, uH + .004, sg) + .012 * p); lib = p; J = .0045; } // du sommet de l'âme à la couronne
    if (mod(aK.y, 7.) > 5.5) { q = cyl(mix(.10 * uR, uR * (gL + .1), sg), gA - .9 * sg * sg, .003); lib = min(1., sg * 3.); } // de la pointe, au ras du sol
    return q + J * lib * cross(vec3(0., 1., 0.), normalize(q + 1e-5)) * bruit(s, gg).x + J * lib * bruit(s, gg).yyz * vec3(.5, .5, .5);
  }
  if (aK.x < 1.5) { // gain : plusieurs points du bord convergent, puis s'enroulent autour de la couronne
    float k = aK.y - (${N_GAIN}. - 1.) * .5, a0 = uBord.z, av = clamp((uGain * 1.9 - .12 * abs(k)) , 0., 1.), qu = clamp((uGain - .42) * 1.9, 0., 1.);
    float u = mix(qu, av, s), e = smoothstep(0., .55, u);
    vec3 d = vec3(uBord.x, uH * .7, uBord.y) + vec3(cos(a0), 0., -sin(a0)) * k * .017;
    vec3 f = cyl(uR * mix(.98, .9, u), a0 + sign(k) * (.12 + 2.5 * smoothstep(.45, 1., u)) * (1. - .12 * abs(k)), uH + .004);
    q = mix(d, f, e); float co = clamp((av - qu) * 1.6, 0., 1.); return q + co * (.006 * sin(3.14159 * e) * bruit(s, gg) + .0022 * bruit(s, gg + 9.)); // encore court : zigzag plus petit
  }
  float r0 = mix(.75 * uR, uR * (gL * .8), smoothstep(.35, 1., uCoup)), r1 = mix(uR, uR * gL, smoothstep(0., .3, uCoup)); // décharge : part du corps, puis s'en détache
  q = cyl(mix(r0, r1, s), gA - .25 * s * s, uH + .012 * p);
  return q + .0085 * clamp((r1 - r0) / (.55 * uR), .12, 1.) * lib * bruit(s, gg) * vec3(1., .5, 1.);
}
vec3 anneau(float s) { float a = s * PI2; if (aK.x < 3.5) return cyl(uR * 1.01 + .0016 * (zig(s * 36., 300.) + .3), a, uH);
  float c = floor(s * 40.); return cyl(uR * (1. + (.35 + .11 * min(uCoupN, 8.)) * (1. - pow(1. - uCoup, 2.5))) + .0035 * zig(s * 40., 400.) * sin(3.14159 * s), a, uH * .6); }
void main() {
  float s = position.x, v = position.y, e = 1., larg = .0052; vChaud = 1.; vV = v; vA = 0.; gg = aK.y * 31. + aK.x * 211.; vec3 p, p2; bool vu = false;
  for (int i = 0; i < 6; i++) gS[i] = 0.;
  if (aK.x < .5) {
    float n = uN < 2.5 ? 0. : uN < 3.5 ? 5. : min(${N_ARCS}., 5. + uN); // 3 charges : 5 éclairs ; 4 : 9 ; 8 : 13 ; au plus ${N_ARCS}
    vu = aK.y < n && (aK.z < .5 || uN > 3.5);
    float P = .30 + .22 * h1(aK.y + 5.), t = uT / P + h1(aK.y) * 7., c = mod(floor(t), 911.), f = fract(t); gg += mod(c, 29.) * 7.;
    gS[2] = h2(aK.y, c + 11.); gS[4] = smoothstep(0., .22, f); // il pousse, vit, puis s'éteint
    gA = PI2 * (aK.y * .618 + .3 * h2(aK.y, c)) + uAng; gL = 1.22 + .22 * h2(aK.y, c + 5.) + (uN > 3.5 ? .10 + .03 * min(uN - 4., 5.) : 0.);
    e = (1. - smoothstep(.62, 1., f)) * (.65 + .35 * h2(floor(uT * 30.), aK.y)); larg *= uN < 3.5 ? .85 : 1. + .05 * min(uN - 4., 5.);
  } else if (aK.x < 1.5) { vu = uGain >= 0.; e = (1. - smoothstep(.75, 1., uGain)) * (.75 + .25 * h2(floor(uT * 30.), aK.y)); larg *= .95; }
  else if (aK.x < 2.5) {
    float n = min(${N_COUP}., 5. + 1.6 * uCoupN); vu = uCoup >= 0. && aK.y < n && (aK.z < .5 || uCoupN > 2.5);
    gA = PI2 * (aK.y + .6 * h2(aK.y, uCoupN)) / n + uAng; gL = 1.35 + .11 * min(uCoupN, 8.) + .3 * h1(aK.y + 3.); e = 1. - smoothstep(.45, 1., uCoup); larg *= 1. + .06 * min(uCoupN, 8.);
  } else if (aK.x < 3.5) { vu = uN > 1.5 || uGain > .3; // liseré : des vagues d'énergie courent sur le bord de la couronne
    float a = s * PI2 - uAng, w = .5 + .5 * sin(a * 3. + uT * 9.) * sin(a * 2. - uT * 5.); e = (uN < 1.5 ? 0. : uN < 2.5 ? .30 : uN < 3.5 ? .5 : .8) * (.25 + .75 * w);
    if (uGain > .3) { float d = abs(mod(s * PI2 - uBord.z + 3.14159, PI2) - 3.14159) / 3.14159, g = (uGain - .3) / .7; e = max(e, exp(-pow((d - g) * 5., 2.)) * (1. - g * .6)); }
    larg *= .8; }
  else { vu = uCoup >= 0.; e = .55 * pow(1. - max(uCoup, 0.), 1.6) * (.5 + .08 * min(uCoupN, 6.)); larg *= 1.3; vChaud = .4; }
  if (!vu || e < .01) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float ds = .012;
  if (aK.x > 2.5) { p = anneau(s); p2 = anneau(s + ds); }
  else if (aK.z > .5) { // branche : suit l'éclair, puis s'en écarte
    float o = .38 + .2 * h2(aK.y, 7.), sg = h2(aK.y, 9.) < .5 ? -1. : 1.; vec3 c0 = chemin(o), av = chemin(min(1., o + .3)) - c0, la = cross(vec3(0., 1., 0.), av) * sg;
    p = c0 + (av * .75 + la * .75) * s + .0035 * s * bruit(s * .6, gg + 60.); p2 = c0 + (av * .75 + la * .75) * (s + ds) + .0035 * (s + ds) * bruit((s + ds) * .6, gg + 60.); larg *= .6; e *= .8;
  } else { p = chemin(s); p2 = chemin(s + ds); }
  vec4 a = modelViewMatrix * vec4(p, 1.), b = modelViewMatrix * vec4(p2, 1.); vec3 n = cross(b.xyz - a.xyz, a.xyz); n /= max(length(n), 1e-7);
  if (aK.x < 2.5) larg *= (aK.x > .5 && aK.x < 1.5 ? 1. : mix(1.15, .3, s)) + (aK.z < .5 && aK.x < 2.5 ? .9 * exp(-s * 14.) : 0.); // pied lumineux sur la toupie, pointe fine
  a.xyz += n * v * larg; vA = e; gl_Position = projectionMatrix * a;
}`;
const FS = /* glsl */`
varying float vV, vA, vChaud;
void main() {
  float d = abs(vV), coeur = smoothstep(.20, .05, d) * vChaud, gaine = smoothstep(.42, .12, d), lueur = pow(1. - d, 2.2);
  vec3 c = vec3(1., .40, .02) * lueur * .8 + vec3(1., .66, .08) * gaine * .75 + vec3(1.2, 1.15, .85) * coeur; // lueur orangée, gaine dorée, cœur brûlant
  gl_FragColor = vec4(c, clamp(lueur * .55 + gaine * .5, 0., .95)) * vA; // un peu opaque : se lit sur une table claire et par-dessus l'aura
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
let G = null, MAT = null;
const U0 = () => ({ uT: 0, uN: 0, uR: 0.042, uH: 0.026, uTop: 0.05, uAng: 0, uGain: -1, uCoup: -1, uCoupN: 0 });
function matiere() {
  const uniforms = { uBord: { value: new THREE.Vector3() } }; for (const [k, v] of Object.entries(U0())) uniforms[k] = { value: v };
  return new THREE.ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
}
const pt = new THREE.Vector3(), inv = new THREE.Matrix4(), m4 = new THREE.Matrix4();
export const ampliFxActif = () => !globalThis.__AMPLI_FX_AVANT_28_12 && !globalThis.__AMPLI_UNE_CHARGE;
export function creerAmpliFx(mesh) {
  G ||= geometrie(); MAT ||= matiere();
  const fx = new THREE.Mesh(G, MAT), u = { ...U0(), bord: new THREE.Vector3() };
  // Vrai bord, sa hauteur et vrai sommet de CETTE toupie, dans le repère de la racine (une fois, à la création) ; lames déployées non comptées.
  // Le bord = rayon le plus grand dans 24 secteurs, puis celui du quart le plus court : des crocs ou des lames isolés ne comptent pas, l'éclair part du corps
  mesh.racine.updateMatrixWorld(true); inv.copy(mesh.racine.matrixWorld).invert(); const ray = new Float32Array(24), haut = new Float32Array(24); let top = 0;
  mesh.rotor.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !o.visible) return; for (let p = o; p && p !== mesh.rotor; p = p.parent) if (p === mesh.lamesDeployees) return;
    const P = o.geometry.attributes.position, pas = Math.max(1, Math.floor(P.count / 2500)); m4.multiplyMatrices(inv, o.matrixWorld);
    for (let i = 0; i < P.count; i += pas) { pt.fromBufferAttribute(P, i).applyMatrix4(m4); const q = Math.hypot(pt.x, pt.z), k = Math.floor((Math.atan2(pt.x, pt.z) / TOUR + 1) * 24) % 24; if (q > ray[k]) { ray[k] = q; haut[k] = pt.y; } if (pt.y > top) top = pt.y; } });
  const ordre = [...ray.keys()].sort((a, b) => ray[a] - ray[b]), q = ordre[6];
  if (ray[q] > 0) { u.uR = Math.min(0.054, Math.max(0.03, ray[q])); u.uH = Math.min(0.036, Math.max(0.016, ordre.slice(3, 12).reduce((t, k) => t + haut[k], 0) / 9 + 0.003)); u.uTop = Math.min(0.085, Math.max(0.034, top * 0.97)); }
  fx.userData = { geoPartagee: true, matPartage: true, ampliFx: true, u, niv: 0, tGain: -1e9, tCoup: -1e9, gx: 0, gz: 0 };
  fx.visible = false; fx.frustumCulled = false; fx.castShadow = fx.receiveShadow = false; fx.raycast = () => {};
  fx.onBeforeRender = () => { const v = MAT.uniforms; for (const k in u) if (k !== 'bord') v[k].value = u[k]; v.uBord.value.copy(u.bord); MAT.uniformsNeedUpdate = true; };
  mesh.racine.add(fx);
  return fx;
}
// n = nombre de charges ; false : toupie hors jeu, tout s'éteint d'un coup
export function majAmpliFx(t, fx, n, now) {
  const d = fx.userData, u = d.u, r = t.mesh.racine;
  if (n === false) { d.niv = 0; d.tGain = d.tCoup = -1e9; fx.visible = false; return; }
  if (n > d.niv) { // gain : la toupie vient de toucher le bord, donc le point touché est du côté opposé au centre
    const x = r.position.x, z = r.position.z, l = Math.hypot(x, z) || 1, R = (t.s?.rayon || 0.042) * 1.12; d.gx = x + x / l * R; d.gz = z + z / l * R; d.tGain = now;
  } else if (!n && d.niv) { d.tCoup = now; u.uCoupN = d.niv; d.tGain = -1e9; }
  d.niv = n;
  const g = (now - d.tGain) / GAIN_MS, c = (now - d.tCoup) / COUP_MS;
  u.uGain = g >= 0 && g < 1 ? g : -1; u.uCoup = c >= 0 && c < 1 ? c : -1; u.uN = n;
  fx.visible = n > 1 || u.uGain >= 0 || u.uCoup >= 0;
  if (!fx.visible) return;
  fx.renderOrder = 10; // par-dessus le halo et l'aura (creerToupieJeu met tout à 7 après la création)
  u.uT = now * 0.001 % 600; u.uAng = t.mesh.rotor.rotation.y * 0.15 % TOUR; // même sens que la toupie, ralenti : à sa vraie vitesse l'œil ne verrait qu'un disque
  if (u.uGain >= 0) { const x = (d.gx - r.position.x) / r.scale.x, z = (d.gz - r.position.z) / r.scale.z; u.bord.set(x, z, Math.atan2(x, z)); } // le point reste sur le bord pendant que la toupie repart
}
