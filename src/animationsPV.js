// 2/01 (Louis : « choisir une nouvelle animation de dégâts […] des petites boules, un laser ») : fin de duel, ce qui vole de la toupie
// gagnante vers les points de vie du perdant. Purement visuel : les PV retirés, la durée et l'instant du dernier coup sont ceux des
// gouttes d'origine (drainer, src/main.js). Chaque peintre est une fonction du temps (ms) : rien ne s'accumule, tout se nettoie.
// Un seul canvas par coup, retiré à la fin ou par annulerPV. Liste et possession : src/cosmetiques.js. Essai : outils/cosmetiques-ecran.mjs
import { parametres } from './parametres.js';
export const DERNIER_COUP = 1200 * 13 / 14 + 520, FIN = 2150; // dernière goutte d'origine ; plus rien à l'écran après FIN
const D = DERNIER_COUP, TAU = Math.PI * 2, borne = k => Math.max(0, Math.min(1, k)), adouci = k => k * k * (3 - 2 * k), entre = (a, b, k) => a + (b - a) * k;
const reduit = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null, calme = () => !!reduit?.matches || !!parametres.moinsAnime;

// Quand la vie descend : [instant, part des PV perdus]. Le dernier coup est toujours D.
const BOULES = [0, 1, 2, 3, 4].map(i => 520 + i * (D - 520) / 4), ECLAIRS = [0, 1, 2, 3].map(i => 420 + i * (D - 420) / 3); // éclairs : 2,5 par seconde au plus
export const COUPS = {
  boulets: BOULES.map((t, i) => [t, (i + 1) / 5]), foudre: ECLAIRS.map((t, i) => [t, (i + 1) / 4]), marteau: [[D, 1]],
  laser: Array.from({ length: 12 }, (_, i) => [420 + i * (D - 420) / 11, (i + 1) / 12]),
};

// ---------------------------------------------------------------- Peintres : (c, t, s), s = { src: [{x,y}], v: {x,y,w,h}, u: taille, r: hasards }
const halo = (c, x, y, r, teinte, a) => { if (a <= 0 || r <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${teinte},${a})`); g.addColorStop(1, `rgba(${teinte},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const eclats = (c, x, y, tau, u, r, k, n, teinte) => { // petites étincelles d'un choc
  const p = tau / 260; if (p < 0 || p > 1) return; c.strokeStyle = `rgba(${teinte},${1 - p})`; c.lineWidth = 2.4 * u; c.lineCap = 'round'; c.beginPath();
  for (let i = 0; i < n; i++) { const a = r[(k + i) % 97] * TAU, d = (10 + 34 * r[(k + i + 31) % 97]) * u * Math.sqrt(p); c.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d); c.lineTo(x + Math.cos(a) * (d + 9 * u * (1 - p)), y + Math.sin(a) * (d + 9 * u * (1 - p))); } c.stroke(); };
const onde = (c, x, y, tau, duree, rx, ry, teinte, ep) => { const p = tau / duree; if (p < 0 || p > 1) return; c.strokeStyle = `rgba(${teinte},${.85 * (1 - p)})`; c.lineWidth = ep * (1 - p) + .5; c.beginPath(); c.ellipse(x, y, rx * (.3 + .7 * Math.sqrt(p)), ry * (.3 + .7 * Math.sqrt(p)), 0, 0, TAU); c.stroke(); };

function bille(c, x, y, R, tourne, a) {
  c.globalAlpha = a; const g = c.createRadialGradient(x - R * .38, y - R * .42, R * .05, x, y, R);
  g.addColorStop(0, '#ffffff'); g.addColorStop(.22, '#dfe7ee'); g.addColorStop(.55, '#8d9aa8'); g.addColorStop(.85, '#3a444f'); g.addColorStop(1, '#6e7c8a');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); c.strokeStyle = '#12171ccc'; c.lineWidth = R * .1; c.stroke();
  c.strokeStyle = '#1c232a99'; c.lineWidth = R * .12; c.beginPath(); c.ellipse(x, y, R * .96, R * .96 * Math.abs(Math.cos(tourne)) + .1, .5, 0, Math.PI); c.stroke(); c.globalAlpha = 1; // rainure : on la voit rouler
}
const PEINTRES = {
  gouttes(c, t, s) { // (aperçu de la boutique seulement : en duel, ce sont les gouttes d'origine)
    for (let i = 0; i < 14; i++) { const k = (t - i * 1200 / 14) / 520; if (k < 0 || k > 1) continue; const e = k * k, a = s.src[0], v = s.v, mx = (a.x + v.x) / 2 + (s.r[i] - .5) * 60 * s.u, my = Math.min(a.y, v.y) - 14 * s.u, p = e < .45 ? e / .45 : (e - .45) / .55;
      const x = e < .45 ? entre(a.x, mx, p) : entre(mx, v.x, p), y = e < .45 ? entre(a.y, my, p) : entre(my, v.y, p); halo(c, x, y, 13 * s.u, '255,60,90', .6); c.fillStyle = '#ff5a70'; c.beginPath(); c.arc(x, y, entre(8, 4, e) * s.u, 0, TAU); c.fill(); }
  },
  boulets(c, t, s) { // cinq grosses billes d'acier : un rebond au sol, puis un coup franc sur la vie, et elles retombent
    const R = 15 * s.u, v = s.v;
    BOULES.forEach((h, i) => {
      const a = s.src[i % s.src.length], cote = i % 2 ? 1 : -1, x1 = v.x + (i - 2) * v.w * .15, y1 = v.y - v.h * .2, tau = t - h, part = h - 520;
      if (t < part || tau > 480) return;
      if (tau < 0) {
        const k = (t - part) / 520, sol = Math.max(a.y, v.y) + 46 * s.u, xm = entre(a.x, x1, .5) + cote * 26 * s.u; let x, y;
        if (k < .46) { const p = k / .46; x = entre(a.x, xm, p); y = entre(a.y, sol, p) - 4 * 34 * s.u * p * (1 - p); } else { const p = (k - .46) / .54; x = entre(xm, x1, p); y = entre(sol, y1, p) - 4 * 62 * s.u * p * (1 - p); }
        onde(c, xm, sol + R, t - part - 239, 200, 30 * s.u, 8 * s.u, '220,230,240', 3 * s.u);
        bille(c, x, y, R * borne(.5 + k * 4), k * 9 + i, 1);
      } else {
        const q = tau / 1000; bille(c, x1 + cote * 190 * s.u * q, y1 - 330 * s.u * q + 1500 * s.u * q * q, R, tau / 60, borne((480 - tau) / 200));
        eclats(c, x1, v.y, tau, s.u, s.r, i * 11, 9, '255,206,110'); onde(c, x1, v.y, tau, 260, 40 * s.u, 20 * s.u, '235,242,250', 5 * s.u);
      }
    });
  },
  laser(c, t, s) { // un rayon continu : il se charge, accroche la vie, la chauffe et la fait couler
    const v = s.v, charge = adouci(borne(t / 380)), va = borne((t - 300) / 120), fin = borne((t - D) / 200), force = va * (1 - fin), k = borne((t - 420) / (D - 420)), cx = v.x + Math.sin(k * Math.PI * 2 - Math.PI / 2) * v.w * .32, cy = v.y;
    if (t > 420 && t < D + 420) { c.fillStyle = `rgba(255,${Math.round(150 - 90 * k)},40,${.42 * borne((t - 420) / 300) * borne((D + 420 - t) / 420)})`; c.beginPath(); c.roundRect(v.x - v.w / 2, v.y - v.h / 2, v.w, v.h, 6); c.fill(); }
    for (let i = 0; i < 12; i++) { const q = (t - 460 - i * (D - 460) / 12) / 480; if (q < 0 || q > 1) continue; const x = v.x + (s.r[i] - .5) * v.w * .8, y = v.y + v.h * .4 + 90 * s.u * q * q, l = (5 + 5 * s.r[i + 20]) * s.u; // la vie fondue
      c.fillStyle = `rgba(255,${Math.round(170 - 110 * q)},50,${1 - q})`; c.beginPath(); c.ellipse(x, y, l * .6, l * (1 + q), 0, 0, TAU); c.fill(); }
    for (const a of s.src) {
      halo(c, a.x, a.y, (16 + 26 * charge) * s.u, '60,235,255', .85 * charge * (1 - fin));
      if (force <= 0) continue; const x = entre(a.x, cx, va), y = entre(a.y, cy, va), ep = (1 + .12 * Math.sin(t / 70)) * force * s.u; c.lineCap = 'round';
      for (const [l, coul] of [[22, 'rgba(0,190,255,.20)'], [12, 'rgba(40,225,255,.55)'], [5, 'rgba(225,253,255,.98)']]) { c.strokeStyle = coul; c.lineWidth = l * ep; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(x, y); c.stroke(); }
    }
    if (va >= 1) { halo(c, cx, cy, 34 * s.u * (1 - fin), '255,190,90', .9); halo(c, cx, cy, 14 * s.u * (1 - fin), '255,255,235', .9); }
  },
  foudre(c, t, s) { // quatre éclairs francs, l'un après l'autre : chacun s'éteint doucement avant le suivant (pas de clignotement)
    const v = s.v;
    ECLAIRS.forEach((h, n) => {
      const tau = t - h, a = s.src[n % s.src.length], x1 = v.x + (s.r[n + 3] - .5) * v.w * .6;
      if (tau > -300 && tau < 0) halo(c, a.x, a.y, 34 * s.u * (1 + tau / 300), '190,150,255', .75 * (1 + tau / 300));
      if (tau < 0 || tau > 340) return; const al = 1 - adouci(tau / 340), dx = x1 - a.x, dy = v.y - a.y, L = Math.hypot(dx, dy) || 1, N = Math.max(6, Math.round(L / (26 * s.u))), pts = [];
      for (let i = 0; i <= N; i++) { const k = i / N, e = i && i < N ? (s.r[(n * 17 + i * 5) % 97] - .5) * 46 * s.u * Math.min(1, L / (170 * s.u)) : 0; pts.push([a.x + dx * k - dy / L * e, a.y + dy * k + dx / L * e]); }
      const trait = () => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
        if (L > 90 * s.u) for (const j of [Math.floor(N * .35), Math.floor(N * .65)]) { const [x, y] = pts[j], g = s.r[n * 7 + j] > .5 ? 1 : -1; c.moveTo(x, y); c.lineTo(x + dx / L * 24 * s.u - dy / L * g * 20 * s.u, y + dy / L * 24 * s.u + dx / L * g * 20 * s.u); c.lineTo(x + dx / L * 40 * s.u - dy / L * g * 46 * s.u, y + dy / L * 40 * s.u + dx / L * g * 46 * s.u); } c.stroke(); };
      c.lineJoin = c.lineCap = 'round'; for (const [l, q] of [[18, `rgba(130,80,255,${.28 * al})`], [8, `rgba(190,150,255,${.7 * al})`], [3.4, `rgba(255,250,215,${al})`]]) { c.lineWidth = l * s.u; c.strokeStyle = q; trait(); }
      halo(c, x1, v.y, 46 * s.u, '190,150,255', .8 * al); eclats(c, x1, v.y, tau, s.u, s.r, n * 13 + 5, 10, '255,244,170');
    });
  },
  marteau(c, t, s) { // un gros maillet : il se lève, retient son coup, puis s'abat une seule fois
    const v = s.v, u = s.u * 1.15, L = Math.max(70 * s.u, Math.min(120 * u, v.y - 12 * s.u)), monte = adouci(borne(t / 1250)), tape = borne((t - 1440) / (D - 1440)), tau = t - D, px = v.x - L, py = v.y - v.h / 2 - 27 * u, haut = -Math.max(.75, Math.min(1.45, Math.asin(borne((py - 27 * u) / L)))); // levé aussi haut que l'écran le permet
    let a = entre(.35, haut, monte) + (t > 1250 && t < 1440 ? -.06 * Math.sin((t - 1250) / 190 * Math.PI) : 0); if (t >= 1440) a = entre(haut, 0, tape * tape * tape); if (tau > 0) a = -.16 * Math.exp(-tau / 90) * Math.abs(Math.sin(tau / 45));
    const vis = borne(t / 260) * borne((FIN - 60 - t) / 260); if (vis <= 0) return;
    if (tau < 0) halo(c, px + Math.cos(a) * L, py + Math.sin(a) * L, 62 * u * monte, '255,176,60', .55 * monte * vis);
    if (tau >= 0) { // onde, éclats de bois et fêlures
      onde(c, v.x, v.y, tau, 420, 130 * s.u, 44 * s.u, '255,214,120', 9 * s.u); onde(c, v.x, v.y, tau - 70, 380, 90 * s.u, 30 * s.u, '255,255,255', 4 * s.u); eclats(c, v.x, v.y, tau, 2 * s.u, s.r, 9, 16, '255,206,110');
      c.strokeStyle = `rgba(255,236,200,${.9 * borne((430 - tau) / 300)})`; c.lineWidth = 2 * s.u; c.beginPath(); for (let i = 0; i < 6; i++) { const g = i % 2 ? 1 : -1, x = v.x + g * (8 + i * 2) * s.u; c.moveTo(v.x, v.y); c.lineTo(x + g * 14 * s.u, v.y + (s.r[i] - .5) * v.h * .8); c.lineTo(x + g * (30 + 16 * s.r[i + 9]) * s.u, v.y + (s.r[i + 5] - .5) * v.h); } c.stroke();
    }
    c.save(); c.globalAlpha = vis; c.translate(px, py); c.rotate(a);
    c.fillStyle = '#7a4320'; c.strokeStyle = '#2c1508'; c.lineWidth = 2 * u; c.beginPath(); c.roundRect(-26 * u, -5.5 * u, L + 20 * u, 11 * u, 5 * u); c.fill(); c.stroke(); c.fillStyle = '#a8642f'; c.fillRect(-20 * u, -3.5 * u, L, 2.5 * u);
    c.translate(L, 0); const g = c.createLinearGradient(-21 * u, 0, 21 * u, 0); g.addColorStop(0, '#ffcf6a'); g.addColorStop(.35, '#f08a1c'); g.addColorStop(1, '#a8440c'); c.fillStyle = g; c.beginPath(); c.roundRect(-21 * u, -27 * u, 42 * u, 54 * u, 6 * u); c.fill(); c.stroke();
    c.fillStyle = '#ffe2a0'; for (const y of [-27, 17]) { c.beginPath(); c.roundRect(-24 * u, y * u, 48 * u, 10 * u, 4 * u); c.fill(); c.stroke(); }
    c.restore();
  },
};
const TEINTES = { gouttes: '255,60,90', boulets: '200,214,228', laser: '60,225,255', foudre: '190,150,255', marteau: '255,176,60' };
const immobile = (id, c, t, s) => { const a = borne(t / 300) * borne((FIN - t) / 400); c.save(); c.translate(s.v.x, s.v.y); c.scale(1, .45); halo(c, 0, 0, s.v.w * .7, TEINTES[id], .8 * a); c.restore(); }; // mouvement réduit : une lueur de la bonne couleur sur la vie, rien ne vole
const hasards = () => Array.from({ length: 97 }, Math.random);
function toile(l, h, cls) { const e = document.createElement('canvas'), d = Math.min(1.5, devicePixelRatio || 1); e.className = cls; e.width = Math.round(l * d); e.height = Math.round(h * d); e.setAttribute('aria-hidden', 'true'); const c = e.getContext('2d'); c.scale(d, d); return [e, c]; }

// En duel. src() : points à l'écran des toupies qui frappent ; rect : ligne du perdant ; coup(part, dernier) : la vie descend ;
// T(f, ms) : minuteur de l'appelant ; els : sa liste à nettoyer (chaque élément a remove()).
export function jouerAnimationPV(id, { src, rect, coup, T, els }) {
  const [e, c] = toile(innerWidth, innerHeight, 'pv-toile'), t0 = performance.now(), fixe = calme(), s = { src: src(), v: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, w: rect.width, h: rect.height }, u: innerWidth > 720 ? 1.25 : 1, r: hasards() };
  let vivant = true; const fin = () => { vivant = false; e.remove(); };
  document.body.append(e); els.push({ remove: fin });
  const image = () => { if (!vivant) return; const t = performance.now() - t0; c.clearRect(0, 0, innerWidth, innerHeight); if (fixe) immobile(id, c, t, s); else { const p = src(); if (p.length) s.src = p; PEINTRES[id](c, t, s); } requestAnimationFrame(image); };
  image();
  for (const [t, k] of COUPS[id]) T(() => { if (vivant) coup(k, k === 1); }, t); // minuteurs, pas images : la vie descend à l'heure même si l'écran saccade
  T(fin, FIN);
}

// Aperçu de la boutique : une petite toupie, une vie, la même animation. Rend { jouer, arreter } ; au repos, une image parlante.
export function apercuPV(boite, id) {
  const l = boite.clientWidth || 130, h = boite.clientHeight || 92, [e, c] = toile(l, h, 'cosm-toile'), r = hasards(), s = { src: [{ x: l * .2, y: h * .62 }], v: { x: l * .68, y: h * .5, w: l * .46, h: 16 }, u: .48, r }; if (id === 'marteau') s.v.y = h * .76;
  boite.replaceChildren(e); let t0 = 0, n = 0;
  const vie = t => id === 'gouttes' ? borne((t - 520) / (D - 520)) : (COUPS[id].filter(x => x[0] <= t).at(-1)?.[1] || 0);
  const dessin = t => {
    c.clearRect(0, 0, l, h); const a = s.src[0], v = s.v, x = v.x - v.w / 2, y = v.y - v.h / 2;
    c.fillStyle = '#0008'; c.beginPath(); c.roundRect(x, y, v.w, v.h, 8); c.fill(); c.fillStyle = '#ff4d64'; c.beginPath(); c.roundRect(x + 2, y + 2, (v.w - 4) * (1 - .6 * vie(t)), v.h - 4, 6); c.fill();
    c.fillStyle = '#c9d3dd'; c.beginPath(); c.moveTo(a.x - 7, a.y + 8); c.lineTo(a.x + 7, a.y + 8); c.lineTo(a.x, a.y + 22); c.fill(); c.fillStyle = '#ff8a2a'; c.beginPath(); c.ellipse(a.x, a.y + 7, 15, 5, 0, 0, TAU); c.fill(); c.fillStyle = '#ffe2b0'; c.beginPath(); c.arc(a.x, a.y + 2, 4, 0, TAU); c.fill();
    if (t > 0) (calme() && t0 ? immobile.bind(null, id) : PEINTRES[id])(c, t, s);
  };
  const repos = { gouttes: 700, boulets: 860, laser: 1100, foudre: ECLAIRS[1] + 60, marteau: 1400 }[id];
  const image = k => { if (k !== n || !e.isConnected) return; const t = performance.now() - t0; if (t >= FIN) { t0 = 0; dessin(repos); boite.classList.remove('joue'); return; } dessin(t); requestAnimationFrame(() => image(k)); };
  dessin(repos);
  return { jouer() { t0 = performance.now(); boite.classList.add('joue'); image(++n); }, arreter() { n++; t0 = 0; boite.classList.remove('joue'); dessin(repos); } };
}
