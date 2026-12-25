// Caméra des manches contre les gobelins (Louis, 25/12) : vue de dessus tant qu'on n'a pas lancé, puis descente et suivi de la toupie.
// La caméra glisse au-dessus du plateau en gardant toujours la même orientation : elle ne tourne jamais autour de la toupie.
// Elle recule quand la toupie va vite (lancer, ×2, ×3), pour qu'on voie toujours où elle va.
// Ancien (vue de dessus tout le temps) : globalThis.__CAMERA_GOBELINS_AVANT = true
import * as THREE from 'three';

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

// ---------------------------------------------------------------- Duels (Louis, 25/12 : « toujours la visu sur les deux toupies, avec un peu de marge, un plan un peu large »)
// Au lancer, la caméra descend puis suit le MILIEU des toupies. Le recul est calculé : la plus petite distance où chaque toupie ET sa barre de vie
// tiennent dans la zone libre (marges et interface retirées). On prévoit où elles vont pour reculer d'avance ; on se rapproche lentement.
// Ancien : globalThis.__CAMERA_DUEL_AVANT = true
export const SUIVI_DUEL = {
  descente: 0.9, retour: 0.55,  // secondes
  plongee: 50, plongeeBord: 59, // degrés sous l'horizon ; près du bord avant la caméra se redresse : le rebord (et celui de la Cuve) ne cache pas la toupie
  marge: 0.12, reserve: 0.012, aise: 0.045, // part de l'écran, sur chaque bord ; réserve en plus (secousses) ; aise visée en temps normal
  demiLargeur: 0.57, distance: 1.4, // plan le plus serré : moitié de la largeur vue (écran étroit) et distance (m)
  prevoir: 0.5,                 // secondes de trajet prévues
  elan: 0.35,                   // plus une toupie file, plus le plan est large tout autour d'elle (s) : un choc peut la renvoyer n'importe où
  milieu: 0.45, recul: 0.4,     // amortis (s)
  rapproche: 0.1,               // rapprochement : m/s au plus
};
const V = { b: 0, x: 0, z: 0, vx: 0, vz: 0, d: 1, vd: 0, pic: 1, haut: 0, a: 50, va: 0, picA: 50, libre: null, lu: -1e9, suivies: new Map() };
export const etatDuel = V;
export const duelActif = () => V.b > 0;
// Zone libre en pixels : marges de 12 %, puis la barre du duel (haut), le tableau des joueurs (droite, grand écran), le bouton des émotes (bas)
function zoneLibre(w, h, maintenant) {
  if (V.libre && V.libre.w === w && V.libre.h === h && maintenant - V.lu < 500) return V.libre;
  const m = SUIVI_DUEL.marge, r = id => { const e = document.getElementById(id), q = e?.getBoundingClientRect(); return q?.width && q.height && getComputedStyle(e).visibility !== 'hidden' ? q : null; };
  const L = { w, h, g: w * m, d: w * (1 - m), t: h * m, b: h * (1 - m) }, barre = r('duelInterface'), salon = w > 700 && r('salon'), emote = r('btnEmote');
  if (barre && barre.bottom < h * 0.3) L.t = Math.max(L.t, barre.bottom + 6);
  if (salon && salon.left > w * 0.6) L.d = Math.min(L.d, salon.left - 6);
  if (emote && emote.top > h * 0.7) L.b = Math.min(L.b, emote.top - 4);
  V.lu = maintenant; return V.libre = L;
}
// Cadre le plus proche de (D, x, z) où tous les points tiennent, sous l'angle a : on fait d'abord glisser le regard, on ne recule que si ça ne suffit pas.
// px : mètres par pixel et par mètre de distance. Chaque bord donne une borne sur le regard, qui s'écarte avec la distance.
function cadre(points, L, a, px, D, x, z) {
  const sa = Math.sin(a), ca = Math.cos(a), P = [], hb = 24 * px * D, lb = 30 * px * D; // barre de vie : 56 × 7 px, le % au-dessus
  for (const p of points) { const l = Math.max(p.r, lb);
    P.push([p.x - l, 0.075 + hb * ca, p.z - hb * sa], [p.x + l, 0.075 + hb * ca, p.z - hb * sa], [p.x - p.r, -0.034, p.z], [p.x + p.r, -0.034, p.z], [p.x, -0.034, p.z + p.r], [p.x, 0.05, p.z - p.r]); } // −3,4 cm : fond de la Cuve
  const kh = sa - L.yh * ca, kb = sa - L.yb * ca, eh = (L.yh - L.yc) / kh, eb = (L.yc - L.yb) / kb; let lo = -9, hi = 9;
  for (const [, Y, Z] of P) { hi = Math.min(hi, Z - Y * (ca + L.yh * sa) / kh); lo = Math.max(lo, Z - Y * (ca + L.yb * sa) / kb); }
  D = Math.max(D, (lo - hi) / (eh + eb)); z = Math.min(hi + eh * D, Math.max(lo - eb * D, z));
  lo = -9; hi = 9;
  for (const [X, Y, Z] of P) { const f = -Y * sa - (Z - z) * ca; lo = Math.max(lo, X - L.xr * f); hi = Math.min(hi, X - L.xl * f); }
  D = Math.max(D, (lo - hi) / (L.xr - L.xl)); x = Math.min(hi + (L.xc - L.xl) * D, Math.max(lo - (L.xr - L.xc) * D, x));
  return { D, x, z };
}
// toupies : toutes celles du duel encore debout, ou null. decal : décalage de l'image (pixels). Modifie pos et cible sur place.
export function majSuiviDuel(dt, toupies, camera, pos, cible, w, h, decal, rayon) {
  const R = SUIVI_DUEL, oui = !!toupies?.length && w > 0 && h > 0;
  if (!oui && V.b === 0) { V.suivies.clear(); V.libre = null; return; }
  const maintenant = performance.now(), tan = Math.tan(camera.fov * Math.PI / 360), px = 2 * tan / h, neuf = V.b === 0;
  V.b = Math.max(0, Math.min(1, V.b + (oui ? dt / R.descente : -dt / R.retour)));
  if (neuf) Object.assign(V, { a: R.plongee, va: 0, picA: R.plongee });
  const s = V.b * V.b * (3 - 2 * V.b), regard = pos.clone().sub(cible), D0 = regard.length(), a0 = Math.asin(regard.y / D0), a = a0 + (V.a * Math.PI / 180 - a0) * s;
  // bords de la zone libre, en tangentes depuis l'axe de la caméra
  const Z = oui ? zoneLibre(w, h, maintenant) : V.libre, e = R.reserve, tx = X => (X + decal.x - w / 2) * px, ty = Y => (h / 2 - Y - decal.y) * px;
  V.haut = neuf ? Z.t : V.haut + (Z.t - V.haut) * (1 - Math.exp(-dt / 0.4));
  const L = { xl: tx(Z.g + e * w), xr: tx(Z.d - e * w), yh: ty(V.haut + e * h), yb: ty(Z.b - e * h) };
  const jx = R.aise * w * px, jy = R.aise * h * px, xc = (L.xl + L.xr) / 2, yc = (L.yh + L.yb) / 2; L.xc = xc * s; L.yc = yc * s;
  const mini = Math.max(R.distance, R.demiLargeur / (tan * camera.aspect));
  let points = null;
  if (oui) {
    points = toupies.map(t => ({ x: t.x, z: t.z, r: (t.s?.rayon || 0.046) * 1.15 }));
    const dans = (x, z, l) => { const n = Math.hypot(x, z), q = n > l ? l / n : 1; return [x * q, z * q]; }, plus = toupies.flatMap((t, i) => {
      let m = V.suivies.get(t); if (!m) V.suivies.set(t, m = { x: t.x, z: t.z, ux: 0, uz: 0, v: 0 });
      if (dt > 0) { const k = 1 - Math.exp(-dt / 0.1); m.ux += ((t.x - m.x) / dt - m.ux) * k; m.uz += ((t.z - m.z) / dt - m.uz) * k; m.x = t.x; m.z = t.z; m.v += (Math.hypot(m.ux, m.uz) - m.v) * (1 - Math.exp(-dt / 0.3)); }
      const r = points[i].r, lim = Math.max(rayon - r, Math.hypot(t.x, t.z)), e = m.v * R.elan;
      return [[m.ux * R.prevoir, m.uz * R.prevoir], [e, 0], [-e, 0], [0, e], [0, -e]].map(([a, b]) => { const [x, z] = dans(t.x + a, t.z + b, lim); return { x, z, r }; });
    });
    const tous = points.concat(plus), mil = c => (Math.min(...tous.map(p => p[c])) + Math.max(...tous.map(p => p[c]))) / 2, bx = mil('x'), bz = mil('z');
    { const q = Math.max(0, Math.min(1, (Math.max(...tous.map(p => p.z)) / rayon - 0.68) / 0.14)), veut = R.plongee + (R.plongeeBord - R.plongee) * q;
      V.picA = Math.max(veut, V.picA - 2.5 * dt); [V.a, V.va] = ressort(V.a, V.va, V.picA, 0.45, dt); }
    const plein = { xl: L.xl + jx, xr: L.xr - jx, yh: L.yh - jy, yb: L.yb + jy, xc, yc }, ideal = cadre(tous, plein, V.a * Math.PI / 180, px, mini, bx, bz);
    if (neuf) Object.assign(V, { x: ideal.x, z: ideal.z, d: ideal.D, pic: ideal.D, vx: 0, vz: 0, vd: 0 });
    [V.x, V.vx] = ressort(V.x, V.vx, ideal.x, R.milieu, dt); [V.z, V.vz] = ressort(V.z, V.vz, ideal.z, R.milieu, dt);
    V.pic = Math.max(ideal.D, V.pic - R.rapproche * dt);
    [V.d, V.vd] = ressort(V.d, V.vd, V.pic, R.recul, dt);
  }
  let x = cible.x + (V.x - cible.x) * s, z = cible.z + (V.z - cible.z) * s; let D = D0 + (V.d - D0) * s;
  if (oui) { // garantie : si une toupie déborderait quand même, on corrige tout de suite (en douceur au tout début de la descente)
    const q = Math.min(1, V.b / 0.22), k = q * q * (3 - 2 * q), c = cadre(points, L, a, px, D, x, z);
    V.manque = Math.max(Math.abs(c.D - D), Math.abs(c.x - x), Math.abs(c.z - z));
    D += (c.D - D) * k; x += (c.x - x) * k; z += (c.z - z) * k;
    if (V.b === 1 && V.manque > 0) { V.d = D; V.pic = Math.max(V.pic, D); V.x = x; V.z = z; }
  }
  // la caméra se place pour que le milieu tombe au centre de la zone libre
  const sa = Math.sin(a), ca = Math.cos(a), y = cible.y * (1 - s);
  pos.set(x - L.xc * D, y + sa * D - L.yc * D * ca, z + ca * D + L.yc * D * sa);
  cible.set(pos.x, pos.y - sa * D, pos.z - ca * D);
}
