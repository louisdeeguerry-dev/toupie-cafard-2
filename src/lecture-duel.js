// Lecture visuelle des états autoritaires. h est en ms réelles, j en secondes de jeu.
const EXTRA_MAX = 120;
const borner = (x, min, max) => Math.min(max, Math.max(min, x));

export function creerLectureDuel(intervalle, ancienne = false, precedente = null, debut = 0) {
  const decalage = precedente?.decalage;
  const seuil = Math.max(precedente?.dernier?.h ?? -Infinity,
    decalage == null ? -Infinity : debut - decalage - 2 * intervalle);
  return {
    intervalle, ancienne, seuil, tampon: [], observations: [], dernier: null,
    decalage: ancienne ? decalage : null, gigue: 0, perteRecente: 0, delai: intervalle + 25,
    cadenceJeu: 0, curseur: null, lecturePrecedente: null,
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

export function lireInstantanes(L, maintenant) {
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

export function echantillonToupie(v0, v1, lecture, sortie, ancienne = false) {
  const { k, dj, extra } = lecture, k2 = k * k, k3 = k2 * k;
  const L = (p, q) => p + (q - p) * k;
  const H = (p0, p1, w0, w1) => (2 * k3 - 3 * k2 + 1) * p0 + (k3 - 2 * k2 + k) * w0 * dj + (-2 * k3 + 3 * k2) * p1 + (k3 - k2) * w1 * dj;
  const avecVitesse = v0 !== v1 && v1[8] != null && v0[8] != null && dj > 0 && v1[5] === v0[5];
  sortie.x = avecVitesse ? H(v0[2], v1[2], v0[8], v1[8]) : L(v0[2], v1[2]);
  sortie.z = avecVitesse ? H(v0[3], v1[3], v0[9], v1[9]) : L(v0[3], v1[3]);
  if (extra && v1[8] != null && !v1[5]) { sortie.x += v1[8] * extra; sortie.z += v1[9] * extra; }
  sortie.ratio = L(v0[4], v1[4]);
  sortie.tombe = ancienne || k >= 1 ? v1[5] : v0[5];
  sortie.ix = L(v0[6] || 0, v1[6] || 0);
  sortie.iz = L(v0[7] || 0, v1[7] || 0);
  return sortie;
}
