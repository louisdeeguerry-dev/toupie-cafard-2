// Caméra des manches contre les gobelins (Louis, 25/12) : vue de dessus tant qu'on n'a pas lancé, puis descente et suivi de la toupie.
// La caméra glisse au-dessus du plateau en gardant toujours la même orientation : elle ne tourne jamais autour de la toupie.
// Elle recule quand la toupie va vite (lancer, ×2, ×3), pour qu'on voie toujours où elle va.
// Ancien (vue de dessus tout le temps) : globalThis.__CAMERA_GOBELINS_AVANT = true
import * as THREE from 'three';
import { creuxEn } from './cuve2.js';

export const SUIVI_GOB = {
  descente: 0.8, retour: 0.5,   // secondes
  distance: 1.08, demiLargeur: 0.335, // recul (m), et moitié de la largeur du plateau visible au minimum sur un écran étroit (m)
  plongee: 48,                  // degrés sous l'horizon
  recentrage: 0.64,             // 1 : toupie pile au centre ; moins : le plateau reste mieux cadré au bord
  avance: 0.22, avanceMax: 0.11, // regard en avant : secondes de trajet, plafond (m)
  amorti: 0.3,                  // secondes
  recul: 0.16, reculMax: 1.35,  // recul par m/s vus à l'écran, plafond
};
const S = { b: 0, pret: false, cible: null, x: 0, z: 0, vx: 0, vz: 0, ax: 0, az: 0, vit: 0, d: 1, px: 0, pz: 0 };
export const etatSuivi = S; // lecture seule (essais)

// Ressort amorti sans dépassement : la vitesse de la caméra reste continue, même quand la toupie rebondit
function ressort(x, v, but, temps, dt) {
  const w = 2 / temps, a = w * dt, e = 1 / (1 + a + 0.48 * a * a + 0.235 * a * a * a), c = x - but, t = (v + w * c) * dt;
  return [but + (c + t) * e, (v - w * t) * e];
}
// Toupie suivie : la dernière lancée ; quand elle s'arrête, celle qui tourne encore le plus
function choisir(toupies) {
  if (S.cible && toupies.includes(S.cible)) return S.cible;
  return S.b < 0.05 || !S.cible ? toupies[toupies.length - 1] : toupies.reduce((a, t) => (t.rotation > a.rotation ? t : a));
}
const dir = new THREE.Vector3(), but = new THREE.Vector3();
// toupies : les miennes encore en jeu, ou null (vue de dessus). Modifie pos et cible (vue de dessus) sur place.
export function majSuivi(dt, toupies, camera, pos, cible) {
  const R = SUIVI_GOB, oui = !!toupies?.length;
  if (oui) {
    const t = choisir(toupies), neuf = S.b === 0;
    if (neuf) Object.assign(S, { x: t.x * R.recentrage, z: t.z * R.recentrage, vx: 0, vz: 0, ax: 0, az: 0, vit: 0, d: 1 });
    if (neuf || t !== S.cible) { S.px = t.x; S.pz = t.z; }
    S.cible = t;
    if (dt > 0) {
      const ux = (t.x - S.px) / dt, uz = (t.z - S.pz) / dt; S.px = t.x; S.pz = t.z; // vitesse vue à l'écran (accélération ×N comprise)
      const k = 1 - Math.exp(-dt / 0.35), n = Math.hypot(ux, uz);
      const f = n > 1e-6 ? Math.min(R.avance, R.avanceMax / n) : 0;
      S.ax += (ux * f - S.ax) * k; S.az += (uz * f - S.az) * k; S.vit += (n - S.vit) * (1 - Math.exp(-dt / 0.7));
      [S.x, S.vx] = ressort(S.x, S.vx, t.x * R.recentrage + S.ax, R.amorti, dt);
      [S.z, S.vz] = ressort(S.z, S.vz, t.z * R.recentrage + S.az, R.amorti, dt);
      const veut = Math.min(R.reculMax, 1 + S.vit * R.recul + (toupies.length > 1 ? 0.08 : 0));
      S.d += (veut - S.d) * (1 - Math.exp(-dt / 0.6));
    }
  } else if (S.b === 0) { S.cible = null; return; }
  S.b = Math.max(0, Math.min(1, S.b + (oui ? dt / R.descente : -dt / R.retour)));
  const s = S.b * S.b * (3 - 2 * S.b), tan = Math.tan(camera.fov * Math.PI / 360), a = R.plongee * Math.PI / 180;
  const D = Math.max(R.distance, R.demiLargeur / (tan * camera.aspect)) * S.d;
  but.set(S.x, 0.015, S.z); dir.set(0, Math.sin(a), Math.cos(a)).multiplyScalar(D).add(but);
  pos.lerp(dir, s); cible.lerp(but, s);
}
export const suiviActif = () => S.b > 0;

// ---------------------------------------------------------------- Duels (Louis, 25/12 : « toujours la visu sur les deux toupies », puis « plus épique, vraiment un plan près du bureau »)
// Au lancer, la caméra plonge de la vue de dessus jusqu'au ras du plateau, puis suit toutes les toupies au plus près. Le recul est calculé : la caméra la plus
// proche où chaque toupie ET sa barre de vie tiennent dans la zone libre. Elles s'éloignent : on recule et on remonte un peu ; elles reviennent : on replonge.
// Ancien (vue de dessus) : globalThis.__CAMERA_DUEL_AVANT = true ; défaut : version A, sans rotation (Louis, 25/12) ; version B, qui tourne : globalThis.__CAMERA_DUEL_TOURNE = true
export const SUIVI_DUEL = {
  descente: 1.1, retour: 0.6,   // secondes
  plongee: 9, plongeeLoin: 15, plongeeBord: 27, // inclinaison (degrés) : toupies proches, éloignées, contre le bord avant. Vues sous l'axe, les toupies le sont 5 à 15° de plus
  hauteur: 0.6,                 // où tombe le milieu des toupies dans la zone libre (0 haut, 1 bas) : plus bas que le centre, on voit le décor derrière
  marge: 0.07, reserve: 0.008, aise: 0.03, // part de l'écran, sur chaque bord ; réserve (secousses) ; aise visée en temps normal
  distance: 0.62, distanceFin: 0.42, // au plus près (m) ; gros plan de fin de duel
  tourne: !!globalThis.__CAMERA_DUEL_TOURNE, // false : caméra fixe (version A, défaut) ; true : rotation douce autour du combat (version B)
  biais: 15, biaisLarge: 65,    // angle voulu entre la ligne des toupies et le regard : écran étroit (presque l'une derrière l'autre), écran large (presque côte à côte)
  plongeePres: 34, contact: 0.24, // l'une passe devant l'autre : on remonte (degrés) dès que leurs bords sont à moins de cette distance (m), pour toujours voir les deux au choc
  tourMax: 75, tourVite: 30,    // rotation : degrés au plus de chaque côté, degrés par seconde au plus
  prevoir: 0.28, elan: 0.1,    // secondes de trajet prévues ; largeur en plus selon la vitesse (s)
  milieu: 0.3, recul: 0.28,     // amortis (s)
  rapproche: 0.2, replonge: 1.8, // rapprochement : m/s, et part de l'écart rattrapée par seconde (vif de loin, doux à l'arrivée)
};
const V = { b: 0, x: 0, z: 0, vx: 0, vz: 0, d: 1, vd: 0, pic: 1, haut: 0, a: 14, va: 0, y: 0, vy: 0, c2: 0, s2: 0, choc: 0, vChoc: 0, raccord: 1, libre: null, lu: -1e9, suivies: new Map() };
export const etatDuel = V;
export const duelActif = () => V.b > 0;
// Zone libre en pixels : marges, puis la barre du duel (haut), le tableau des joueurs (droite, grand écran), le bouton des émotes (bas)
function zoneLibre(w, h, maintenant) {
  if (V.libre && V.libre.w === w && V.libre.h === h && maintenant - V.lu < 500) return V.libre;
  const m = SUIVI_DUEL.marge, r = id => { const e = document.getElementById(id), q = e?.getBoundingClientRect(); return q?.width && q.height && getComputedStyle(e).visibility !== 'hidden' ? q : null; };
  const L = { w, h, g: w * m, d: w * (1 - m), t: h * m, b: h * (1 - m) }, barre = r('duelInterface'), salon = w > 700 && r('salon'), emote = r('btnEmote');
  if (barre && barre.bottom < h * 0.3) L.t = Math.max(L.t, barre.bottom + 6);
  if (salon && salon.left > w * 0.6) L.d = Math.min(L.d, salon.left - 6);
  if (emote && emote.top > h * 0.7) L.b = Math.min(L.b, emote.top - 4);
  V.lu = maintenant; return V.libre = L;
}
const RAD = Math.PI / 180, serre = (x, a, b) => Math.max(a, Math.min(b, x));
// Repère de la caméra : inclinaison a, rotation y (0 : côté du joueur)
function repere(a, y) {
  const sa = Math.sin(a), ca = Math.cos(a), sy = Math.sin(y), cy = Math.cos(y);
  return { F: [-sy * ca, -sa, -cy * ca], D: [cy, 0, -sy], H: [-sy * sa, ca, -cy * sa] };
}
const scal = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
// Bornes de la caméra dans SON repère (u : droite, v : haut, f : avant) pour que tout tienne : u ≥ Aᵢ + pᵢ·f et u ≤ Bⱼ + qⱼ·f (pareil pour v).
// Deux familles : le corps des toupies, et leurs barres (taille fixe en pixels : on resserre la zone d'autant).
function bornes(pts, K, L, px) {
  const g = [28 * px, 0], haut = [26 * px, 0], N = () => [-1e9, -1e9], X = () => [1e9, 1e9], A = N(), B = X(), C = N(), E = X();
  for (const p of pts) for (const [o, lx, ly, k] of [[0, 0, 0.075, 0], [p.r, 0, 0.03, 1], [-p.r, 0, 0.03, 1], [0, p.r, 0, 1], [0, -p.r, 0.06, 1]]) {
    const q = [p.x + K.D[0] * o + K.av[0] * lx, k ? ly + p.y : ly, p.z + K.D[2] * o + K.av[1] * lx], u = scal(q, K.D), v = scal(q, K.H), f = scal(q, K.F);
    A[k] = Math.max(A[k], u - (L.xr - g[k]) * f); B[k] = Math.min(B[k], u - (L.xl + g[k]) * f);
    C[k] = Math.max(C[k], v - (L.yh - haut[k]) * f); E[k] = Math.min(E[k], v - L.yb * f);
  }
  let f = 1e9;
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) f = Math.min(f, (B[j] - A[i]) / (L.xr - g[i] - L.xl - g[j]), (E[j] - C[i]) / (L.yh - haut[i] - L.yb));
  const en = f => ({ u0: Math.max(A[0] + (L.xr - g[0]) * f, A[1] + L.xr * f), u1: Math.min(B[0] + (L.xl + g[0]) * f, B[1] + L.xl * f),
    v0: Math.max(C[0] + (L.yh - haut[0]) * f, C[1] + L.yh * f), v1: Math.min(E[0], E[1]) + L.yb * f });
  return { f, en };
}
// Rotation voulue : la ligne des toupies (moyennée : si elles tournent vite l'une autour de l'autre, on ne bouge pas) vue de biais, au plus court
function viser(toupies, R, dt, etroit) {
  let c = 0, s = 0, n = 0;
  for (let i = 0; i < toupies.length; i++) for (let j = i + 1; j < toupies.length; j++) { const x = toupies[i].x - toupies[j].x, z = toupies[i].z - toupies[j].z; c += z * z - x * x; s += 2 * x * z; n++; }
  const k = 1 - Math.exp(-dt / 0.9); V.c2 += (c / (n || 1) - V.c2) * k; V.s2 += (s / (n || 1) - V.s2) * k;
  const force = Math.hypot(V.c2, V.s2); if (force < 0.006) return V.y;
  const ligne = Math.atan2(V.s2, V.c2) / 2, biais = (etroit ? R.biais : R.biaisLarge) * RAD, max = R.tourMax * RAD; let mieux = V.y, cout = 1e9;
  for (const q of [-Math.PI, 0, Math.PI]) for (const e of [-biais, biais]) { const y = serre(ligne + q + e, -max, max), perte = Math.abs(ligne + q + e - y) * 1.5 + Math.abs(y - V.y) + Math.abs(y) * 0.15; if (perte < cout) { cout = perte; mieux = y; } }
  return mieux;
}
// Le gros plan change de toupie : la caméra y glisse au lieu de sauter
function neufSujet(toupies) { const n = V.sujet !== toupies[0]; V.sujet = toupies[0]; return n; }
// Gros choc : la caméra pousse un peu vers les toupies (appelé par secouer, donc coupé avec le réglage « secousses »)
export function pousserDuel(force) { if (V.b === 1 && force >= 0.009) V.vChoc = Math.max(V.vChoc, 2.7 * Math.min(1, force / 0.02)); } // vitesse donnée d'un coup, position continue : 7 % plus près au plus fort, 0,07 s après
// toupies : toutes celles du duel encore debout, ou null. gros : gros plan de fin (la chute, puis la gagnante), même caméra basse, plus près. decal : décalage de l'image (pixels). Modifie pos et cible sur place.
export function majSuiviDuel(dt, toupies, camera, pos, cible, w, h, decal, rayon, gros = false) {
  const R = SUIVI_DUEL, oui = !!toupies?.length && w > 0 && h > 0;
  if (!oui && V.b === 0) { V.suivies.clear(); V.libre = null; return; }
  const maintenant = performance.now(), px = 2 * Math.tan(camera.fov * RAD / 2) / h, neuf = V.b === 0;
  V.b = serre(V.b + (oui ? dt / R.descente : -dt / R.retour), 0, 1);
  if (neuf) Object.assign(V, { a: R.plongeeLoin, va: 0, y: 0, vy: 0, c2: 0, s2: 0, choc: 0, vChoc: 0, raccord: 1 });
  const s = V.b * V.b * (3 - 2 * V.b), regard = pos.clone().sub(cible), D0 = regard.length(), a0 = Math.asin(regard.y / D0);
  // bords de la zone libre, en tangentes depuis l'axe de la caméra
  const Z = oui ? zoneLibre(w, h, maintenant) : V.libre, e = R.reserve, tx = X => (X + decal.x - w / 2) * px, ty = Y => (h / 2 - Y - decal.y) * px;
  V.haut = neuf ? Z.t : V.haut + (Z.t - V.haut) * (1 - Math.exp(-dt / 0.4));
  const L = { xl: tx(Z.g + e * w), xr: tx(Z.d - e * w), yh: ty(V.haut + e * h), yb: ty(Z.b - e * h) }, xc = (L.xl + L.xr) / 2, yc = L.yh + (L.yb - L.yh) * R.hauteur;
  const SOL = 0.03; let points = null;
  if (oui) {
    points = toupies.map(t => ({ x: t.x, z: t.z, y: creuxEn(t.x, t.z), // la Cuve : au fond du bol, la toupie est plus bas que le plateau
      r: (t.s?.rayon || 0.046) * 1.1 }));
    const tous = [...points]; let avant = -9, ecart = 0, cache = 0; const sy = Math.sin(V.y), cy = Math.cos(V.y);
    toupies.forEach((t, i) => {
      let m = V.suivies.get(t); if (!m) V.suivies.set(t, m = { x: t.x, z: t.z, ux: 0, uz: 0, v: 0 });
      if (dt > 0) { const k = 1 - Math.exp(-dt / 0.08); m.ux += ((t.x - m.x) / dt - m.ux) * k; m.uz += ((t.z - m.z) / dt - m.uz) * k; m.x = t.x; m.z = t.z; m.v += (Math.hypot(m.ux, m.uz) - m.v) * (1 - Math.exp(-dt / 0.25)); }
      const r = points[i].r, lim = Math.max(rayon - r, Math.hypot(t.x, t.z)); let x = t.x + m.ux * R.prevoir, z = t.z + m.uz * R.prevoir; const l = Math.hypot(x, z); if (l > lim) { x *= lim / l; z *= lim / l; }
      tous.push({ x, z, y: creuxEn(x, z), r: r + m.v * R.elan }); avant = Math.max(avant, t.x * sy + t.z * cy, x * sy + z * cy);
      for (const o of toupies) ecart = Math.max(ecart, Math.hypot(o.x - t.x, o.z - t.z));
    });
    // paire la plus serrée (maintenant ou dans un instant) : cache = 1 si elles se touchent, l'une pile devant l'autre
    const n = toupies.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (const [p, q] of [[points[i], points[j]], [tous[n + i], tous[n + j]]]) {
      const x = p.x - q.x, z = p.z - q.z, l = Math.hypot(x, z) || 1e-6, c = serre(1 - (l - points[i].r - points[j].r) / R.contact, 0, 1);
      cache = Math.max(cache, c * serre((Math.abs(x * sy + z * cy) / l - 0.45) / 0.45, 0, 1));
    }
    if (R.tourne && dt > 0 && toupies.length > 1) {
      const vm = R.tourVite * RAD, veut = serre((viser(toupies, R, dt, w < h) - V.y) / 0.9, -vm, vm) * s; V.vy += (veut - V.vy) * (1 - Math.exp(-dt / 0.45)); V.y += V.vy * dt;
    }
    { const q = serre((avant / rayon - 0.6) / 0.25, 0, 1), l = serre((ecart / rayon - 0.5) / 1.1, 0, 1), veut = Math.max(R.plongee + (R.plongeeLoin - R.plongee) * l, R.plongee + (R.plongeeBord - R.plongee) * q, R.plongee + (R.plongeePres - R.plongee) * cache);
      [V.a, V.va] = ressort(V.a, V.va, veut, veut > V.a ? 0.35 : 0.7, dt); }
    const K = repere(V.a * RAD, V.y); K.av = [sy, cy]; const j = R.aise, jx = j * w * px, jy = j * h * px, b = bornes(tous, K, { xl: L.xl + jx, xr: L.xr - jx, yh: L.yh - jy, yb: L.yb + jy }, px);
    const q = b.en(b.f), rayC = [0, 1, 2].map(i => K.F[i] + xc * K.D[i] + yc * K.H[i]);
    const vm = tous.reduce((o, p) => { const f = scal([p.x, SOL, p.z], K.F) - b.f, v = scal([p.x, SOL, p.z], K.H) - yc * f; return [Math.min(o[0], v), Math.max(o[1], v)]; }, [9, -9]);
    const u = (q.u0 + q.u1) / 2, v = serre((vm[0] + vm[1]) / 2, Math.min(q.v0, q.v1), Math.max(q.v0, q.v1)), P = [0, 1, 2].map(i => u * K.D[i] + v * K.H[i] + b.f * K.F[i]);
    const d = Math.min(4, (P[1] - SOL) / -rayC[1]), but = { x: P[0] + rayC[0] * d, z: P[2] + rayC[2] * d, d: Math.max(gros ? R.distanceFin : R.distance, d) };
    if (neuf) Object.assign(V, { x: but.x, z: but.z, d: but.d, pic: but.d, vx: 0, vz: 0, vd: 0 });
    [V.x, V.vx] = ressort(V.x, V.vx, but.x, R.milieu, dt); [V.z, V.vz] = ressort(V.z, V.vz, but.z, R.milieu, dt);
    V.pic = Math.max(but.d, V.pic - (R.rapproche + R.replonge * (V.pic - but.d)) * dt); [V.d, V.vd] = ressort(V.d, V.vd, V.pic, R.recul, dt);
    { const e = Math.exp(-14 * dt), c = V.vChoc + 14 * V.choc, p = (V.choc + c * dt) * e; V.vChoc = (V.vChoc - 14 * c * dt) * e; V.choc = p; }
  }
  const a = a0 + (V.a * RAD - a0) * s, K = repere(a, V.y * s), x = cible.x + (V.x - cible.x) * s, z = cible.z + (V.z - cible.z) * s, y = cible.y + (SOL - cible.y) * s;
  const D = (D0 + (V.d - D0) * s) * (1 - V.choc * s), ray = [0, 1, 2].map(i => K.F[i] + (xc * K.D[i] + yc * K.H[i]) * s);
  let P = [x - ray[0] * D, y - ray[1] * D, z - ray[2] * D];
  if (gros && neufSujet(toupies)) V.raccord = 0;
  V.raccord = Math.min(1, V.raccord + dt / 0.7);
  if (oui) { // garantie : si une toupie déborderait quand même, on corrige tout de suite (en douceur au tout début de la plongée)
    const q0 = Math.min(1, V.b / 0.22), k = q0 * q0 * (3 - 2 * q0) * (gros ? V.raccord ** 3 : 1); K.av = [Math.sin(V.y * s), Math.cos(V.y * s)];
    const b = bornes(points, K, L, px); let u = scal(P, K.D), v = scal(P, K.H), f = scal(P, K.F); const f1 = Math.min(f, b.f), q = b.en(f1), u1 = serre(u, q.u0, q.u1), v1 = serre(v, q.v0, q.v1);
    V.manque = Math.max(Math.abs(f1 - f), Math.abs(u1 - u), Math.abs(v1 - v));
    u += (u1 - u) * k; v += (v1 - v) * k; f += (f1 - f) * k; P = [0, 1, 2].map(i => u * K.D[i] + v * K.H[i] + f * K.F[i]);
    if (V.b === 1 && V.manque > 0 && !gros) { const d = (P[1] - SOL) / -ray[1]; if (d > 0 && d < 5 && V.choc < 0.002) { V.d = d; V.pic = Math.max(V.pic, d); V.x = P[0] + ray[0] * d; V.z = P[2] + ray[2] * d; } }
  }
  pos.set(P[0], P[1], P[2]); cible.set(P[0] + K.F[0] * D, P[1] + K.F[1] * D, P[2] + K.F[2] * D);
}
