// Lecture visuelle des états autoritaires. h est en ms réelles, j en secondes de jeu.
// 31/12 (Louis : « fluidifier les combats, qu'il n'y ait pas de saut ») : lecture FLUIDE. Chaque état apporte aussi les positions intermédiaires (m.p : une
// toutes les 33 ms environ, sur les 170 dernières ms), donc un message perdu ne laisse pas de trou. Le retard suit la vraie régularité du réseau. Sans
// nouvelles, la toupie continue sur sa lancée (rebond sur le bord compris) puis ralentit ; quand les nouvelles reviennent, l'écart se résorbe en douceur.
// Ancienne lecture : globalThis.__DUEL_FLUIDE_AVANT_31_12 = true (l'hôte reprend aussi l'ancien envoi).
const EXTRA_MAX = 120, EXTRA_PLEIN = 250, EXTRA_FLUIDE = 500, RECOLLE = 0.22;
export const duelFluide = () => !globalThis.__DUEL_FLUIDE_AVANT_31_12;
const borner = (x, min, max) => Math.min(max, Math.max(min, x));

export function creerLectureDuel(intervalle, ancienne = false, precedente = null, debut = 0, fluide = !ancienne && duelFluide()) {
  const decalage = precedente?.decalage;
  const seuil = Math.max(precedente?.dernier?.h ?? -Infinity,
    decalage == null ? -Infinity : debut - decalage - 2 * intervalle);
  return {
    intervalle, ancienne, seuil, tampon: [], observations: [], dernier: null,
    decalage: ancienne ? decalage : null, gigue: 0, perteRecente: 0, delai: intervalle + 25,
    cadenceJeu: 0, curseur: null, lecturePrecedente: null,
    fluide, besoins: precedente?.besoins?.slice(-20) || [], bord: 0, ecarts: new Map(), version: 0, versionLue: 0, enAvance: false, rupture: false,
  };
}

export function recevoirInstantane(L, m, arrivee) {
  if (L.ancienne) {
    const d = m.h != null ? arrivee - m.h : 0;
    L.decalage = L.decalage == null || d < L.decalage ? d : L.decalage + 0.02;
    L.tampon.push({ h: m.h != null ? m.h + L.decalage : arrivee, m });
    L.tampon.sort((a, b) => a.h - b.h);
    if (L.tampon.length > 40) L.tampon.shift();
    L.dernier = { h: m.h, m };
    return true;
  }
  const h = Number.isFinite(m.h) ? m.h : arrivee - (L.decalage ?? 0);
  const d = arrivee - h, T = L.tampon, precedent = L.dernier;
  if (L.fluide) return recevoirFluide(L, m, arrivee, h, d);
  if (h <= L.seuil || (precedent && h < precedent.h && h <= (L.curseur ?? -Infinity))) return false;
  let i = T.length;
  while (i > 0 && T[i - 1].h >= h) {
    if (T[i - 1].h === h) return false;
    i--;
  }
  const etat = { h, m, arrivee };
  T.splice(i, 0, etat);
  if (T.length > 40) T.shift();
  if (!precedent || h > precedent.h) {
    if (precedent) {
      const dh = h - precedent.h;
      const variation = Math.min(90, Math.abs(arrivee - precedent.arrivee - dh));
      L.gigue += (variation - L.gigue) * 0.12;
      if (dh > L.intervalle * 1.65) L.perteRecente = arrivee + 1800;
      L.cadenceJeu = Number.isFinite(m.j) && Number.isFinite(precedent.m.j)
        ? Math.max(0, 1000 * (m.j - precedent.m.j) / dh) : 1;
    } else L.cadenceJeu = Number.isFinite(m.j) ? 0 : 1;
    L.dernier = etat;
    const O = L.observations;
    O.push({ arrivee, d });
    while (O.length > 32 || O[0].arrivee < arrivee - 4000) O.shift();
    L.decalage = O.reduce((min, o) => Math.min(min, o.d), d);
    const marge = arrivee < L.perteRecente ? L.intervalle * 0.35 : 0;
    L.delai = Math.min(260, L.intervalle + 25 + 2 * L.gigue + marge);
  }
  return true;
}

function inserer(L, etat) {
  const T = L.tampon; let i = T.length;
  while (i > 0 && T[i - 1].h >= etat.h - 0.5) { if (Math.abs(T[i - 1].h - etat.h) <= 0.5) { if (!T[i - 1].entre || etat.entre) return false; T.splice(i - 1, 1); } i--; }
  T.splice(i, 0, etat); if (T.length > 60) T.shift();
  return true;
}
function recevoirFluide(L, m, arrivee, h, d) {
  const dernier = L.dernier, T = L.tampon;
  if (h <= L.seuil) return false;
  if (dernier && h <= dernier.h) return !m.p && h > (L.curseur ?? -Infinity) && inserer(L, { h, m, arrivee }); // en retard : ses positions sont déjà dans le suivant (sauf ancien hôte)
  const queue = T.at(-1), avant = dernier?.m.t;
  // positions intermédiaires : mêmes toupies, dans le même ordre que m.t ; rotation et inclinaison sont ramenées entre les deux états qui les entourent
  for (const p of Array.isArray(m.p) ? m.p.slice(-12) : []) {
    if (!Array.isArray(p) || !p.every(Number.isFinite)) continue;
    const hp = h - p[0], k = dernier ? borner((hp - dernier.h) / (h - dernier.h), 0, 1) : 1;
    if (!(p[0] > 0) || p.length !== 2 + 4 * m.t.length || hp <= L.seuil || (queue && hp <= queue.h)) continue;
    inserer(L, { h: hp, entre: true, m: { h: hp, j: m.j - p[1] / 1000, fin: null, t: m.t.map((v, i) => {
      const a = avant?.find(x => x[0] === v[0] && x[1] === v[1]) || v, e = v.slice(), o = 2 + 4 * i;
      e[2] = p[o] / 1e4; e[3] = p[o + 1] / 1e4; e[8] = p[o + 2] / 1e3; e[9] = p[o + 3] / 1e3; e[5] = a[5];
      for (const c of [4, 6, 7, 10]) if (v[c] != null && a[c] != null) e[c] = a[c] + (v[c] - a[c]) * k;
      return e;
    }) } });
  }
  const etat = { h, m, arrivee }; inserer(L, etat); L.dernier = etat; L.version++;
  for (const v of m.t) if (!v[5]) L.bord = Math.max(L.bord, Math.hypot(v[2], v[3]));
  const O = L.observations; O.push({ arrivee, d });
  while (O.length > 80 || O[0].arrivee < arrivee - 4000) O.shift();
  L.decalage = O.reduce((min, o) => Math.min(min, o.d), d);
  // âge qu'avait ma position la plus récente juste avant ce message : c'est le retard qu'il aurait fallu pour ne jamais manquer de positions
  if (queue) { const age = arrivee - L.decalage - queue.h; if (age < 1500) L.besoins.push(age); if (L.besoins.length > 50) L.besoins.shift();
    const s = [...L.besoins].sort((a, b) => a - b); L.delai = borner(s.length < 6 ? L.intervalle + 25 : s[Math.floor(0.92 * s.length)] + 10, 40, 200); }
  const x = T.at(-2); L.cadenceJeu = Number.isFinite(m.j) && x && Number.isFinite(x.m.j) ? borner(1000 * (m.j - x.m.j) / (h - x.h), 0, 10) : Number.isFinite(m.j) ? 0 : 1;
  return true;
}
function lireFluide(L, maintenant) {
  const T = L.tampon, dernier = T.at(-1), dt = Math.max(0, maintenant - (L.lecturePrecedente ?? maintenant)), visee = maintenant - L.decalage - L.delai, fini = L.fini || L.dernier.m.fin;
  L.lecturePrecedente = maintenant;
  const avant = L.curseur, manque = avant == null ? 0 : visee - avant - dt;
  let cible = avant == null || manque > 900 ? visee : avant + borner(dt + manque * Math.min(1, dt * 0.006), dt * 0.8, dt * (manque > 120 ? 1.4 : 1.12));
  cible = Math.max(avant ?? -Infinity, Math.min(cible, dernier.h + (fini ? 0 : EXTRA_FLUIDE))); L.curseur = cible;
  // des nouvelles arrivent alors que j'avançais sans elles (ou saut du curseur) : la position affichée rejoindra la vraie en douceur (echantillonToupie)
  L.rupture = avant != null && (manque > 900 || (L.enAvance && L.version !== L.versionLue)); L.versionLue = L.version; L.pas = dt;
  const e = fini ? 0 : Math.max(0, cible - dernier.h); L.enAvance = e > 0;
  const extra = (Math.min(e, EXTRA_PLEIN) + (e > EXTRA_PLEIN ? (e - EXTRA_PLEIN) * (1 - (e - EXTRA_PLEIN) / (2 * (EXTRA_FLUIDE - EXTRA_PLEIN))) : 0)) / 1000 * L.cadenceJeu;
  while (T.length > 2 && T[1].h <= cible) T.shift();
  let s0 = T[0], s1 = T[0];
  for (const s of T) { if (s.h <= cible) s0 = s; s1 = s; if (s.h >= cible) break; }
  const dj = s1.m.j != null && s0.m.j != null ? s1.m.j - s0.m.j : 0;
  return { s0, s1, cible, extra, k: s1.h > s0.h ? borner((cible - s0.h) / (s1.h - s0.h), 0, 1) : 1, dj, L };
}

export function lireInstantanes(L, maintenant) {
  if (L.fluide) return L.tampon.length ? lireFluide(L, maintenant) : null;
  const T = L.tampon, dernier = T.at(-1);
  if (!dernier) return null;
  let cible, extra = 0;
  if (L.ancienne) cible = maintenant - (L.intervalle === 100 ? 200 : 110);
  else {
    const visee = maintenant - L.decalage - L.delai;
    const dt = maintenant - (L.lecturePrecedente ?? maintenant);
    L.lecturePrecedente = maintenant;
    // On ajuste la vitesse de lecture au lieu de retoucher les dates des paquets.
    // Après une coupure, on rejoint le direct dès que des états récents sont disponibles.
    const avance = L.curseur == null || visee - L.curseur > 300 ? visee
      : L.curseur + borner((visee - L.curseur - dt) * 0.12 + dt, dt * 0.75, dt * 1.15);
    const fini = L.fini || dernier.m.fin;
    cible = L.curseur = Math.max(L.curseur ?? -Infinity, fini ? dernier.h : Math.min(avance, dernier.h + EXTRA_MAX));
    if (cible > dernier.h && !fini) extra = Math.min(EXTRA_MAX, cible - dernier.h) / 1000 * L.cadenceJeu;
    while (T.length > 2 && T[1].h <= cible) T.shift();
  }
  let s0 = T[0], s1 = T[0];
  for (const s of T) {
    if (s.h <= cible) s0 = s;
    s1 = s;
    if (s.h >= cible) break;
  }
  if (L.ancienne && cible > s1.h) extra = Math.min(0.12, (cible - s1.h) / 1000);
  const k = s1.h > s0.h ? borner((cible - s0.h) / (s1.h - s0.h), 0, 1) : 1;
  const dj = s1.m.j != null && s0.m.j != null ? s1.m.j - s0.m.j : 0;
  return { s0, s1, cible, extra, k, dj };
}

function recoller({ L, dj }, v, extra, p) {
  if (extra && v[8] != null && !v[5]) { // sur sa lancée ; au bord, elle rebondit au lieu de sortir de l'arène
    let vx = v[8], vz = v[9]; const R = L.bord;
    for (let reste = extra; reste > 0; reste -= 0.016) { const t = Math.min(0.016, reste); p.x += vx * t; p.z += vz * t; const r = Math.hypot(p.x, p.z);
      if (r > R && r > 0) { const nx = p.x / r, nz = p.z / r, n = vx * nx + vz * nz; p.x = nx * R; p.z = nz * R; if (n > 0) { vx -= 2 * n * nx; vz -= 2 * n * nz; } } }
  }
  const cle = v[0] + v[1]; let e = L.ecarts.get(cle);
  if (!e) L.ecarts.set(cle, e = { dx: 0, dz: 0, x: null, z: null, vx: 0, vz: 0 });
  const s = L.pas / 1000;
  if (L.rupture && e.x != null) { e.dx = e.x + e.vx * s - p.x; e.dz = e.z + e.vz * s - p.z; } else { const f = Math.exp(-s / RECOLLE); e.dx *= f; e.dz *= f; }
  const d = Math.hypot(e.dx, e.dz); if (d < 1e-4) e.dx = e.dz = 0;
  p.x += e.dx; p.z += e.dz;
  if (s > 0 && e.x != null) { e.vx = (p.x - e.x) / s; e.vz = (p.z - e.z) / s; const w = Math.hypot(e.vx, e.vz); if (w > 1.5) { e.vx *= 1.5 / w; e.vz *= 1.5 / w; } }
  e.x = p.x; e.z = p.z;
}

export function echantillonToupie(v0, v1, lecture, sortie, ancienne = false) {
  const { k, dj, extra } = lecture, k2 = k * k, k3 = k2 * k;
  const L = (p, q) => p + (q - p) * k;
  const H = (p0, p1, w0, w1) => (2 * k3 - 3 * k2 + 1) * p0 + (k3 - 2 * k2 + k) * w0 * dj + (-2 * k3 + 3 * k2) * p1 + (k3 - k2) * w1 * dj;
  const avecVitesse = v0 !== v1 && v1[8] != null && v0[8] != null && dj > 0 && v1[5] === v0[5];
  sortie.x = avecVitesse ? H(v0[2], v1[2], v0[8], v1[8]) : L(v0[2], v1[2]);
  sortie.z = avecVitesse ? H(v0[3], v1[3], v0[9], v1[9]) : L(v0[3], v1[3]);
  if (lecture.L) recoller(lecture, v1, extra, sortie);
  else if (extra && v1[8] != null && !v1[5]) { sortie.x += v1[8] * extra; sortie.z += v1[9] * extra; }
  sortie.ratio = L(v0[4], v1[4]);
  sortie.tombe = ancienne || k >= 1 ? v1[5] : v0[5];
  sortie.ix = L(v0[6] || 0, v1[6] || 0);
  sortie.iz = L(v0[7] || 0, v1[7] || 0);
  return sortie;
}
