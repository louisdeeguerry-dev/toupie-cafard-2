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
