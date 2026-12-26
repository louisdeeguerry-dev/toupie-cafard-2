// Musiques d'ambiance de Toupie Royale : composées et jouées ici, sans enregistrement ni mélodie existante (aucune licence tierce).
// Usage : node outils/musique/composer.mjs [accueil|accueil-doux|atelier|manche|duel] [--wav dossier]   → sons/musique/calme-<nom>.mp3 (ffmpeg requis)
// Principe : instruments par modèles physiques (piano feutré, guitare nylon, marimba, contrebasse, cordes, nappe, ocarina, petites percussions),
// harmonie écrite à la main, mélodies par motif : chaque section de 8 mesures a SON motif, repris et varié, puis remplacé. Graine fixe : même résultat.
import { writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SR = 44100, TAU = Math.PI * 2;
let graine = 1; const alea = () => { graine = (graine + 0x6D2B79F5) | 0; let t = Math.imul(graine ^ (graine >>> 15), 1 | graine); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const entre = (a, b) => a + (b - a) * alea(), choix = l => l[Math.floor(alea() * l.length)], hz = m => 440 * 2 ** ((m - 69) / 12);
const SIN = Float32Array.from({ length: 8193 }, (_, i) => Math.sin(TAU * i / 8192)), sinT = p => SIN[((p - Math.floor(p)) * 8192) | 0];

// ------------------------------------------------------------ Instruments (tampons mis en cache, [gauche, droite])
const cache = new Map(), memo = (cle, f) => { if (!cache.has(cle)) cache.set(cle, f()); return cache.get(cle); };
const crete = (l, r, but = 1) => { let c = 1e-9; for (const b of [l, r]) for (const x of b) c = Math.max(c, Math.abs(x)); for (const b of new Set([l, r])) for (let i = 0; i < b.length; i++) b[i] *= but / c; return [l, r]; };
function modal(duree, partiels, attaque) { // partiels : [f, force, tau, écart stéréo]
  const n = Math.round(duree * SR), l = new Float32Array(n), r = new Float32Array(n);
  for (const [f, a, tau, e = 0] of partiels) { if (f > 9000) continue; const p = alea(), k = Math.exp(-1 / (tau * SR)); let g = a; for (let i = 0; i < n; i++) { l[i] += g * sinT(p + f * i / SR); r[i] += g * sinT(p + 0.07 + (f + e) * i / SR); g *= k; } }
  const na = attaque * SR, nf = 0.05 * SR; for (let i = 0; i < n; i++) { const e = (i < na ? 0.5 - 0.5 * Math.cos(Math.PI * i / na) : 1) * Math.min(1, (n - i) / nf); l[i] *= e; r[i] *= e; }
  return [l, r];
}
const piano = m => memo('p' + m, () => { // marteau feutré : peu d'aigus, deux cordes à peine désaccordées, deux vitesses d'extinction
  const f = hz(m), P = []; for (let n = 1; n <= 12 && f * n < 5000; n++) { const fn = f * n * Math.sqrt(1 + 0.0004 * n * n), a = (0.25 + Math.abs(Math.sin(Math.PI * n / 7.3))) / n ** 1.25 * Math.exp(-n * f / 1500), tau = 2.6 * (220 / f) ** 0.5 / (1 + 0.3 * n); P.push([fn, a * 0.75, tau * 0.45, 0.25], [fn * 1.0004, a * 0.35, tau * 1.5, -0.3]); }
  P.push([95, 0.05, 0.03]); return crete(...modal(6, P, 0.009));
});
const pianoDoux = m => memo('pd' + m, () => { // piano sourdine : attaque lente (90 ms), presque que la note et sa première octave, aucun bruit de marteau
  const f = hz(m), P = []; for (let n = 1; n <= 6 && f * n < 3200; n++) { const a = [1, 0.42, 0.2, 0.1, 0.05, 0.03][n - 1] * Math.exp(-n * f / 4000), tau = 3 * (220 / f) ** 0.5 / (1 + 0.25 * n); P.push([f * n, a * 0.7, tau * 0.6, 0.2], [f * n * 1.0003, a * 0.35, tau * 1.6, -0.2]); }
  return crete(...modal(7, P, 0.09));
});
const marimba = m => memo('m' + m, () => { const f = hz(m), t = 0.42 * (262 / f) ** 0.6; return crete(...modal(2, [[f, 1, t, 0.2], [f * 3.98, 0.13, t * 0.3], [f * 9.1, 0.03, 0.03], [f / 2, 0.06, 0.05]], 0.005)); });
const basse = m => memo('b' + m, () => { const f = hz(m); return crete(...modal(2.4, [[f, 1, 0.75, 0], [f * 2.002, 0.42, 0.4, 0.1], [f * 3.01, 0.16, 0.22], [f * 4.02, 0.06, 0.12]], 0.012)); });
function corde(m, duree, eclat, tenue, prise = 0.22) { // corde pincée au doigt (Karplus-Strong accordé)
  return memo(['c', m, duree, eclat, tenue].join(), () => {
    const f = hz(m), P = SR / f - 0.5, N = Math.floor(P), fr = P - N, c = (1 - fr) / (1 + fr), n = Math.round(duree * SR), out = new Float32Array(n), d = new Float32Array(N);
    let lp = 0; for (let i = 0; i < N; i++) { lp += eclat * ((alea() * 2 - 1) - lp); d[i] = lp; }
    const dec = Math.round(N * prise), e = d.slice(); let m0 = 0; for (let i = 0; i < N; i++) { d[i] = e[i] - e[(i + N - dec) % N]; m0 += d[i] / N; } for (let i = 0; i < N; i++) d[i] -= m0;
    const rho = 0.001 ** (1 / (f * tenue)); let i0 = 0, px = 0, ax = 0, ay = 0;
    for (let i = 0; i < n; i++) { const x = d[i0], b = 0.5 * (x + px) * rho; px = x; const y = c * b + ax - c * ay; ax = b; ay = y; d[i0] = y; i0 = (i0 + 1) % N; out[i] = x; }
    let a = 0, b = 0; const k1 = 1 - Math.exp(-TAU * 3200 / SR), k2 = 1 - Math.exp(-TAU * 190 / SR); // caisse : grave un peu renforcé, aigu arrondi
    for (let i = 0; i < n; i++) { a += k1 * (out[i] - a); b += k2 * (a - b); out[i] = (a + 0.5 * b) * Math.min(1, i / 220) * Math.min(1, (n - i) / 2500); }
    return crete(out, out);
  });
}
const guitare = m => corde(m, 3.2, 0.3, 3.4), pizz = m => corde(m, 0.8, 0.22, 0.65, 0.3);
function tenue(m, nom, harmo, voix, vibrato) { // son tenu sans enveloppe (15 s), plusieurs voix qui dérivent : nappe, cordes
  return memo(nom + m, () => {
    const f = hz(m), n = 15 * SR, sorties = [new Float32Array(n), new Float32Array(n)];
    for (const s of sorties) for (let v = 0; v < voix; v++) {
      const det = 1 + entre(-0.0035, 0.0035), fv = entre(0.08, 0.3), pv = alea(), vv = entre(4.4, 5.4), ph0 = alea(); let ph = ph0;
      const hs = harmo.map((a, h) => [h + 1, a, alea()]).filter(([h]) => h * f < 6000);
      for (let i = 0; i < n; i++) { const t = i / SR; ph += f * det * (1 + 0.0011 * sinT(pv + fv * t) + vibrato * sinT(pv + vv * t)) / SR; if ((i & 63) === 0 && ph > 1e4) ph -= 1e4; let y = 0; for (const [h, a, p] of hs) y += a * sinT(p + h * ph); s[i] += y * (0.75 + 0.25 * sinT(ph0 + fv * 0.7 * t)); }
    }
    return crete(...sorties);
  });
}
const nappe = m => tenue(m, 'n', [1, 0.28, 0.12, 0.05, 0.02], 3, 0), cordes = m => tenue(m, 's', [1, 0.5, 0.36, 0.2, 0.13, 0.07, 0.04], 4, 0.0022);
const ocarina = (m, d) => memo(`o${m},${d}`, () => { // flûte ronde : souffle discret, vibrato qui arrive après l'attaque
  const f = hz(m), n = Math.round((d + 0.25) * SR), o = new Float32Array(n); let ph = 0, br = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, v = Math.min(1, Math.max(0, (t - 0.18) / 0.4)); ph += f * (1 - 0.012 * Math.exp(-t * 28) + 0.0035 * v * Math.sin(TAU * 5.1 * t)) / SR; br += 0.12 * ((alea() * 2 - 1) - br); o[i] = (sinT(ph) + 0.13 * sinT(2 * ph) + 0.05 * sinT(3 * ph) + 0.09 * br) * Math.min(1, t / 0.05) * (t > d ? Math.exp(-(t - d) * 18) : 1) * (0.93 + 0.07 * v) * Math.min(1, (n - i) / 400); }
  return crete(o, o);
});
const perc = { // percussions douces : [corps modal, bruit filtré]
  grosse: () => modal(0.5, [[56, 1, 0.12], [84, 0.35, 0.04]], 0.006),
  cadre: () => modal(0.9, [[98, 1, 0.2], [156, 0.5, 0.13], [226, 0.25, 0.08], [331, 0.1, 0.04]], 0.004),
  taiko: () => modal(1.6, [[62, 1, 0.38], [99, 0.45, 0.22], [143, 0.2, 0.12], [205, 0.08, 0.06]], 0.007),
  bois: () => modal(0.2, [[620, 1, 0.022], [1480, 0.25, 0.012]], 0.0025), bois2: () => modal(0.2, [[470, 1, 0.026], [1130, 0.25, 0.014]], 0.0025),
  oeuf: () => souffleP(0.09, 3400, 0.028, 0.016), balai: () => souffleP(0.34, 2300, 0.1, 0.03), doigts: () => souffleP(0.1, 1500, 0.02, 0.003),
};
function souffleP(duree, f, tau, att) { const n = Math.round(duree * SR), o = new Float32Array(n), w = TAU * f / SR, al = Math.sin(w) / 1.4, a0 = 1 + al; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < n; i++) { const x = alea() * 2 - 1, y = (al * (x - x2) + 2 * Math.cos(w) * y1 - (1 - al) * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; const t = i / SR; o[i] = y * (t < att ? t / att : Math.exp(-(t - att) / tau)) * Math.min(1, (n - i) / 300); } return [o, o]; }
const frappeP = nom => memo('x' + nom + Math.floor(alea() * 3), () => crete(...perc[nom]()));

// ------------------------------------------------------------ Table de mixage et réverbération
class Mix {
  constructor(duree, boucle = false) { this.boucle = boucle; /* la fin du morceau (notes, salle) se verse dans son début */ this.n = Math.round(duree * SR); this.l = new Float32Array(this.n); this.r = new Float32Array(this.n); this.el = new Float32Array(this.n); this.er = new Float32Array(this.n); this.notes = 0; }
  pose([a, b], t, vol, pan = 0, envoi = 0.3, { duree = 0, att = 0, rel = 0 } = {}) {
    const d = Math.max(0, Math.round(t * SR)), N = duree ? Math.min(a.length, Math.round((duree + rel) * SR)) : a.length, gl = vol * Math.cos((pan + 1) * Math.PI / 4) * 1.414, gr = vol * Math.sin((pan + 1) * Math.PI / 4) * 1.414; if (!duree) this.notes++;
    for (let i = 0; i < N && (this.boucle || d + i < this.n); i++) { let e = 1; if (duree) { const s = i / SR; e = (s < att ? 0.5 - 0.5 * Math.cos(Math.PI * s / att) : 1) * (s > duree ? 0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, (s - duree) / rel)) : 1); } const x = a[i] * gl * e, y = b[i] * gr * e, k = this.boucle ? (d + i) % this.n : d + i; this.l[k] += x; this.r[k] += y; this.el[k] += x * envoi; this.er[k] += y * envoi; }
  }
  final(rt, amorti) { // salle douce : 4 diffuseurs puis 8 lignes de retard croisées
    const D = [3041, 3373, 3727, 4099, 4481, 4919, 5381, 5861], L = D.map(d => new Float32Array(d)), pos = D.map(() => 0), lp = D.map(() => 0), g = D.map(d => 0.001 ** (d / SR / rt));
    const dif = [[347, 113], [569, 277]].map(p => p.map(d => ({ b: new Float32Array(d), i: 0 }))), passe = (q, x) => { const v = q.b[q.i], y = v - 0.62 * x; q.b[q.i] = x + 0.62 * y; q.i = (q.i + 1) % q.b.length; return y; };
    const pre = Math.round(0.028 * SR), s = new Float32Array(8); let hl = 0, hr = 0, c = 0;
    for (let j = this.boucle ? -12 * SR : 0; j < this.n; j++) { const i = j < 0 ? j + this.n : j; // en boucle : la salle résonne déjà de la fin du morceau
      let xl = i >= pre ? this.el[i - pre] : 0, xr = i >= pre ? this.er[i - pre] : 0; for (const q of dif[0]) xl = passe(q, xl); for (const q of dif[1]) xr = passe(q, xr);
      let som = 0; for (let k = 0; k < 8; k++) { const v = L[k][pos[k]]; lp[k] += amorti * (v - lp[k]); s[k] = lp[k] * g[k]; som += s[k]; } som *= 0.25;
      for (let k = 0; k < 8; k++) { L[k][pos[k]] = s[k] - som + (k & 1 ? xr : xl); pos[k] = (pos[k] + 1) % D[k]; }
      const a = this.l[i] + 0.5 * (s[0] + s[2] - s[4] + s[6]), b = this.r[i] + 0.5 * (s[1] - s[3] + s[5] + s[7]); hl += 0.0045 * (a - hl); hr += 0.0045 * (b - hr); if (j < 0) continue; this.l[i] = a - hl; this.r[i] = b - hr; c = Math.max(c, Math.abs(this.l[i]), Math.abs(this.r[i]));
    }
    if (this.boucle) { for (const x of [this.l, this.r]) for (let i = 0; i < this.n; i++) x[i] *= 0.8 / c; return; } // pas d'égalisation ni d'écrêtage : les respirations restent
    // Égalisation lente (fenêtres de 6 s, aux trois quarts) : aucun passage ne s'efface ni ne ressort par rapport aux autres
    const F = 6 * SR, nf = Math.ceil(this.n / F), e = Array.from({ length: nf }, (_, k) => { let q = 0, n = 0; for (let i = k * F; i < Math.min(this.n, (k + 1) * F); i += 3, n++) q += this.l[i] ** 2 + this.r[i] ** 2; return Math.sqrt(q / n); });
    const moy = e.slice(1, -2).reduce((a, x) => a + x, 0) / (nf - 3), gk = e.map((x, k) => k > nf - 3 ? 0 : Math.min(2, Math.max(0.6, (moy / x) ** 0.75))); gk[nf - 2] = gk[nf - 1] = gk[nf - 3]; c = 0;
    for (let i = 0; i < this.n; i++) { const u = Math.max(0, Math.min(nf - 1.001, i / F - 0.5)), k = Math.floor(u), g2 = gk[k] + (gk[k + 1] - gk[k]) * (u - k); this.l[i] *= g2; this.r[i] *= g2; c = Math.max(c, Math.abs(this.l[i]), Math.abs(this.r[i])); }
    for (const x of [this.l, this.r]) for (let i = 0; i < this.n; i++) x[i] = Math.tanh(x[i] / c * 1.1) * 0.8;
  }
}
// ------------------------------------------------------------ Écriture : accords, voix, motifs
// Accord : 'fondamentale:qualité' ; chaque qualité donne ses notes et sa gamme (demi-tons depuis la fondamentale)
const Q = { maj9: [[0, 4, 7, 11, 14], [0, 2, 4, 7, 9, 11]], add9: [[0, 4, 7, 14], [0, 2, 4, 7, 9]], lyd: [[0, 4, 7, 11, 18], [0, 2, 4, 6, 7, 9, 11]], m9: [[0, 3, 7, 10, 14], [0, 2, 3, 5, 7, 10]], m7: [[0, 3, 7, 10], [0, 3, 5, 7, 10]], sus: [[0, 5, 7, 10, 14], [0, 2, 5, 7, 9]], six: [[0, 4, 7, 9, 14], [0, 2, 4, 7, 9]], m6: [[0, 3, 7, 9, 14], [0, 2, 3, 5, 7, 9]], dom: [[0, 4, 7, 10, 14], [0, 2, 4, 7, 9]], phr: [[0, 5, 7, 10], [0, 3, 5, 7, 10]] };
const NOM = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
const accord = s => { const [n, q] = s.split(':'); return { f: NOM[n], notes: Q[q][0].map(x => (x + NOM[n]) % 12), gamme: Q[q][1].map(x => (x + NOM[n]) % 12) }; };
const grave = (a, bas = 33) => { let m = a.f + 24; while (m < bas) m += 12; return m; };
function voicing(a, avant, bas, haut, nb) { // renversement le plus proche du précédent : les nappes glissent au lieu de sauter
  const cand = []; for (let m = bas; m <= haut; m++) if (a.notes.includes(m % 12)) cand.push(m);
  let mieux = null, cout = 1e9; const essai = (deb, l) => {
    if (l.length === nb) { const pcs = new Set(l.map(x => x % 12)); let c = (nb - pcs.size) * 9 + (pcs.has(a.notes[1]) ? 0 : 5); l.forEach((x, i) => { c += avant ? Math.abs(x - avant[i]) : Math.abs(x - (bas + (haut - bas) * i / (nb - 1))) * 0.5; if (i && l[i] - l[i - 1] < 3) c += 3; }); if (c < cout) { cout = c; mieux = l; } return; }
    for (let i = deb; i < cand.length; i++) essai(i + 1, [...l, cand[i]]);
  }; essai(0, []); return mieux;
}
const proche = (pcs, m, sens = 0) => { for (let d = 0; d < 12; d++) for (const s of sens >= 0 ? [d, -d] : [-d, d]) if (pcs.includes(((m + s) % 12 + 12) % 12)) return m + s; return m; };
const pas = (pcs, m, n) => { const s = Math.sign(n); for (let k = Math.abs(n); k > 0; k--) { do m += s; while (!pcs.includes(((m % 12) + 12) % 12)); } return m; };
// Motif : rythme (en temps) + mouvements par degrés. Joué sur l'accord du moment : temps forts = notes de l'accord.
function nouveauMotif(rythmes) { const r = choix(rythmes); let dir = choix([1, -1]); return r.map(([t, d], i) => { if (alea() < 0.35) dir = -dir; return { t, d, pas: i ? dir * choix([1, 1, 1, 2, 2, 3]) : 0 }; }); }
function varier(m) { const v = m.map(x => ({ ...x })), k = Math.floor(entre(1, v.length)); if (v[k]) v[k].pas = -v[k].pas || 1; if (alea() < 0.5 && v.length > 3) v.splice(Math.floor(entre(1, v.length - 1)), 1); return v; }
function chanter(motif, t0, temps, accordA, centre, jouer) { // jouer(note, temps absolu en s, durée en s, force 0-1)
  let m = null; motif.forEach((x, i) => { const a = accordA(t0 + x.t * temps); m = m === null ? proche(a.notes, centre + Math.round(entre(-3, 3))) : pas(a.gamme, m, x.pas); if (m > centre + 9) m = pas(a.gamme, m, -3); if (m < centre - 8) m = pas(a.gamme, m, 3); if (x.t % 2 === 0 || i === motif.length - 1) m = proche(a.notes, m, -x.pas); jouer(m, t0 + x.t * temps, x.d * temps, 0.72 + 0.28 * Math.sin(Math.PI * (i + 1) / (motif.length + 1))); });
}
const vivant = (v = 0.12) => 1 + entre(-v, v), flou = (s = 0.012) => entre(-s, s);
function cadre({ tempo, sections, progs, parAccord, queue = 7, boucle = false }) { // sections de 8 mesures ; progs[nom] = suite d'accords (parAccord mesures chacun)
  const temps = 60 / tempo, mes = 4 * temps, liste = []; sections.forEach(([p], s) => { for (let b = 0; b < 8; b++) { const l = progs[p]; liste.push(accord(l[Math.floor(b / parAccord) % l.length])); } });
  return { temps, mes, n: sections.length * 8, acc: liste, accordA: t => liste[Math.min(liste.length - 1, Math.max(0, Math.floor(t / mes + 1e-6)))], mix: new Mix(sections.length * 8 * mes + (boucle ? 0 : queue), boucle) };
}
function poserNappe(c, son, vol, bas, haut, nb, parAccord, ouvert, envoi = 0.45, att = 1.8, rel = 2.6) { let av = null; for (let b = 0; b < c.n; b += parAccord) { av = voicing(c.acc[b], av, bas, haut, nb); const v = ouvert(Math.floor(b / 8), b); if (v) av.forEach((m, i) => c.mix.pose(son(m), b * c.mes, vol * v, (i / (nb - 1) - 0.5) * 0.8, envoi, { duree: parAccord * c.mes, att: Math.min(att, parAccord * c.mes * 0.6), rel })); } }

// ------------------------------------------------------------ Les quatre ambiances
const MORCEAUX = {
  // Accueil : nappes et piano feutré, très lent, beaucoup de silence
  accueil() {
    graine = 2401; const progs = { A: ['D:maj9', 'B:m9', 'G:maj9', 'A:sus'], B: ['G:maj9', 'F#:m7', 'E:m9', 'A:sus'], C: ['Bb:lyd', 'D:add9', 'G:maj9', 'D:six'], D: ['B:m9', 'G:maj9', 'D:add9', 'A:sus'] };
    const c = cadre({ tempo: 58, parAccord: 2, progs, sections: [['A', 0], ['A', 1], ['B', 2], ['D', 1], ['C', 2], ['B', 1], ['D', 2], ['C', 0], ['A', 1]] }), S = [0, 1, 2, 1, 2, 1, 2, 0, 1];
    poserNappe(c, nappe, 0.12, 50, 71, 4, 2, s => S[s] === 2 ? 0.8 : 1, 0.5, 3, 4);
    for (let b = 0; b < c.n; b += 2) { const a = c.acc[b], t = b * c.mes, g = grave(a, 35); c.mix.pose(basse(g), t + 0.02, 0.16, 0, 0.15); if (b) c.mix.pose(piano(g + 12), t + flou(), 0.2 * vivant(), -0.25, 0.4);
      const v = voicing(a, null, 55, 72, 4); const f = alea() < 0.5 ? v : [v[0], v[2], v[1], v[3]]; if (S[b >> 3] || b % 4 === 0) f.forEach((m, i) => { if (i && alea() < 0.2) return; c.mix.pose(piano(m), t + (i + 1) * c.temps * (alea() < 0.8 ? 1 : 1.5) + flou(0.02), 0.15 * vivant(), -0.1 + i * 0.1, 0.45); }); }
    const R = [[[0, 2], [2, 1], [3, 3]], [[1, 1], [2, 1], [3, 1], [4, 4]], [[0, 3], [3, 1], [4, 3]], [[0, 1.5], [1.5, 0.5], [2, 2], [4, 4]], [[2, 2], [4, 1], [5, 3]]];
    S.forEach((k, s) => { if (!k) return; const m = nouveauMotif(R), voix = (n, t, d, f) => c.mix.pose(piano(n), t + flou(0.02), 0.3 * f * vivant(), 0.15, 0.55); for (const [b, mo] of k === 2 ? [[0, m], [2, varier(m)], [4, m], [6, varier(varier(m))]] : [[1, m], [5, varier(m)]]) chanter(mo, (s * 8 + b) * c.mes + (k === 1 ? 0 : 0), c.temps, c.accordA, 76, voix); });
    c.mix.final(4.2, 0.32); return c;
  },
  // Accueil (26/12, Louis : « un peu plus agréable, un peu plus douce ») : même famille, mais mélodie ÉCRITE (plus rien au hasard), chantée dans le médium,
  // par petits pas, en phrases de question et de réponse ; piano en sourdine, voix de nappe qui la double, aucune percussion ; boucle sans silence.
  'accueil-doux'() {
    graine = 2612; const progs = { A: ['D:add9', 'B:m9', 'G:maj9', 'A:sus'], B: ['G:maj9', 'D:add9', 'E:m9', 'A:sus'], C: ['B:m9', 'F#:m7', 'G:maj9', 'D:six'], D: ['G:maj9', 'G:m6', 'D:add9', 'A:sus'] };
    // Une ligne = 8 mesures ; [temps, durée, note MIDI] (62 = ré, 66 = fa#, 69 = la, 71 = si, 74 = ré aigu)
    const L = {
      a: [[[0, 2, 66], [2, 2, 69]], [[0, 3.5, 66]], [[0, 2, 66], [2, 2, 64]], [[0, 3.5, 62]], [[0, 2, 67], [2, 2, 71]], [[0, 3.5, 69]], [[0, 2, 67], [2, 2, 66]], [[0, 3.5, 64]]],
      a2: [[[0, 2, 66], [2, 2, 69]], [[0, 2, 71], [2, 2, 69]], [[0, 2, 66], [2, 2, 64]], [[0, 3.5, 62]], [[0, 2, 67], [2, 1, 69], [3, 1, 71]], [[0, 3.5, 69]], [[0, 2, 67], [2, 2, 64]], [[0, 3.5, 64]]],
      b: [[[0, 3, 71], [3, 1, 69]], [[0, 3.5, 67]], [[0, 3, 69], [3, 1, 66]], [[0, 3.5, 64]], [[0, 2, 67], [2, 2, 71]], [[0, 3.5, 69]], [[0, 2, 67], [2, 2, 64]], [[0, 3.5, 69]]],
      c: [[[1, 2, 66], [3, 1, 69]], [[0, 3.5, 71]], [[0, 2, 69], [2, 2, 66]], [[0, 3.5, 64]], [[1, 1, 66], [2, 2, 71]], [[0, 3.5, 69]], [[0, 2, 66], [2, 2, 64]], [[0, 3.5, 62]]],
      d: [[[0, 3, 71], [3, 1, 74]], [[0, 3.5, 71]], [[0, 3, 70], [3, 1, 69]], [[0, 3.5, 67]], [[0, 2, 69], [2, 2, 66]], [[0, 3.5, 69]], [[0, 2, 67], [2, 2, 66]], [[0, 3.5, 64]]],
      e: [[], [[0, 3.5, 66]], [], [[0, 3.5, 62]], [], [[0, 3.5, 69]], [[0, 2, 67], [2, 2, 66]], [[0, 3.5, 64]]],
    };
    const plan = [['A', ''], ['A', 'a'], ['B', 'b'], ['A', 'a2'], ['C', 'c'], ['D', 'd'], ['A', 'a'], ['B', 'b'], ['A', 'e']], c = cadre({ tempo: 57, parAccord: 2, progs, sections: plan, boucle: true }), T = c.temps;
    poserNappe(c, nappe, 0.17, 48, 67, 4, 2, () => 1, 0.5, 3.4, 4.2);
    let av = null; for (let b = 0; b < c.n; b += 2) { const a = c.acc[b], t = b * c.mes, g = grave(a, 35), seul = !plan[b >> 3][1];
      c.mix.pose(basse(g), t + 0.02, 0.12, 0, 0.12, { duree: 2, att: 0.16, rel: 0.4 }); c.mix.pose(pianoDoux(g + 12), t + 0.05 + flou(), 0.12 * vivant(0.08), -0.2, 0.4);
      av = voicing(a, av, 52, 67, 4); [[1, 0], [2, 1], [3, 2], [5, 3], [6, 1]].forEach(([i, q], j) => { if (!seul && j === 4 && b % 4) return; c.mix.pose(pianoDoux(av[q]), t + i * T + flou(0.02), (j ? 0.1 : 0.085) * vivant(0.1), -0.25 + q * 0.12, 0.45); }); } // bercement lent, sous la mélodie
    plan.forEach(([, l], s) => { if (l) L[l].forEach((mes, b) => mes.forEach(([t, d, m], i) => { const t0 = (s * 8 + b) * c.mes + t * T, f = (i ? 0.85 : 1) * (m > 70 ? 0.88 : 1); // les notes hautes sont jouées moins fort
      c.mix.pose(pianoDoux(m), t0 + flou(0.015), 0.22 * f * vivant(0.06), 0.1, 0.5); c.mix.pose(nappe(m), t0, 0.07 * f, 0.15, 0.6, { duree: d * T, att: 0.5, rel: 1.1 }); })); });
    c.mix.final(3.8, 0.24); return c;
  },
  // Atelier et boutique : guitare nylon, marimba, contrebasse, petits bois et balais, balancement léger
  atelier() {
    graine = 88; const progs = { A: ['G:maj9', 'E:m9', 'C:maj9', 'D:sus'], B: ['C:maj9', 'B:m7', 'A:m9', 'D:sus'], C: ['E:m9', 'A:dom', 'C:maj9', 'G:six'], D: ['Eb:lyd', 'G:six', 'A:m9', 'D:sus'] };
    const plan = [['A', 0], ['A', 1], ['B', 2], ['A', 1], ['C', 3], ['B', 2], ['D', 0], ['C', 1], ['B', 3], ['A', 2], ['D', 1], ['C', 2], ['A', 0]], c = cadre({ tempo: 82, parAccord: 1, progs, sections: plan }), sw = c.temps * 0.09; // croches balancées
    poserNappe(c, nappe, 0.055, 52, 71, 4, 1, () => 1, 0.4, 0.9, 1.4);
    const doigtes = [[0, 2, 3, 1, 4, 2, 3, 1], [0, 3, 2, 4, 1, 3, 2, 3], [0, 2, 1, 3, 2, 4, 3, 2]];
    let doigt = doigtes[0]; for (let b = 0; b < c.n; b++) { const s = b >> 3, k = plan[s][1], a = c.acc[b], t = b * c.mes, g = grave(a, 31), dern = b % 8 === 7; if (b % 8 === 0) doigt = choix(doigtes);
      const v = [grave(a, 40), ...voicing(a, null, 52, 69, 4)]; doigt.forEach((q, i) => { if (i && alea() < (k === 3 ? 0.5 : 0.28)) return; c.mix.pose(guitare(v[q]), t + i * c.temps / 2 + (i % 2 ? sw : 0) + flou(), (i ? 0.17 : 0.22) * vivant(0.18), -0.32, 0.25); });
      if (k || b % 2 === 0) { c.mix.pose(basse(g), t + flou(0.008), 0.32 * vivant(), 0, 0.06); if (k && alea() < 0.75) c.mix.pose(basse(proche(a.notes.slice(0, 3), g + 7)), t + 2.5 * c.temps + sw, 0.22 * vivant(), 0, 0.06); }
      if (k) for (let i = 0; i < 8; i++) { if (i % 2 || alea() < 0.3) c.mix.pose(frappeP('oeuf'), t + i * c.temps / 2 + (i % 2 ? sw : 0) + flou(0.006), (i % 2 ? 0.05 : 0.028) * vivant(0.25), 0.4, 0.12); }
      if (k >= 1) { c.mix.pose(frappeP('grosse'), t, 0.2, 0, 0.05); c.mix.pose(frappeP('balai'), t + c.temps + flou(0.008), 0.05 * vivant(), 0.12, 0.2); c.mix.pose(frappeP('balai'), t + 3 * c.temps + flou(0.008), 0.058 * vivant(), 0.12, 0.2); }
      if (k >= 2) for (const i of choix([[3, 6], [3], [1.5, 6], [6]])) c.mix.pose(frappeP(alea() < 0.5 ? 'bois' : 'bois2'), t + i * c.temps / 2 + (i % 2 ? sw : 0), 0.045 * vivant(0.25), -0.5, 0.35); }
    const R = [[[0, 1], [1.5, 0.5], [2, 1], [3.5, 2]], [[0.5, 0.5], [1, 1], [2, 0.5], [2.5, 1.5], [4, 2]], [[0, 1.5], [1.5, 1], [3, 0.5], [3.5, 0.5], [4, 2]], [[1, 0.5], [1.5, 0.5], [2, 2], [4.5, 0.5], [5, 2]]];
    plan.forEach(([, k], s) => { if (!k) return; const m = nouveauMotif(R), voix = (n, t, d, f) => { const q = (t / c.temps * 2) % 2; const tt = t + (Math.round(q) === 1 ? sw : 0) + flou(); if (k === 3) c.mix.pose(piano(n), tt, 0.28 * f * vivant(), 0.2, 0.4); else c.mix.pose(marimba(n), tt, 0.24 * f * vivant(), 0.28, 0.35); }; for (const [b, mo] of [[0, m], [2, varier(m)], [4, m], [6, varier(varier(m))]]) if (k > 1 || b % 4 === 0) chanter(mo, (s * 8 + b) * c.mes, c.temps, c.accordA, k === 3 ? 74 : 71, voix); });
    c.mix.final(1.9, 0.4); return c;
  },
  // Manche contre les gobelins : cordes pincées et ocarina qui se répondent, pas chaloupé, tambour sur cadre
  manche() {
    graine = 733; const progs = { A: ['D:six', 'E:dom', 'G:maj9', 'D:add9'], B: ['B:m9', 'E:dom', 'G:maj9', 'A:sus'], C: ['F:lyd', 'C:add9', 'G:six', 'D:six'], D: ['G:maj9', 'F#:m7', 'E:m9', 'A:sus'] };
    const plan = [['A', 0], ['A', 1], ['B', 2], ['D', 1], ['A', 3], ['C', 2], ['B', 1], ['C', 0], ['D', 3], ['A', 2], ['B', 3], ['C', 1], ['D', 2], ['A', 1], ['C', 3], ['A', 0]], c = cadre({ tempo: 102, parAccord: 1, progs, sections: plan });
    poserNappe(c, nappe, 0.06, 54, 72, 4, 1, () => 1, 0.4, 0.8, 1.2);
    for (let b = 0; b < c.n; b++) { const s = b >> 3, k = plan[s][1], a = c.acc[b], t = b * c.mes, g = grave(a, 33), v = voicing(a, null, 57, 72, 3), T = c.temps;
      c.mix.pose(pizz(g + 12), t + flou(0.008), 0.34 * vivant(), -0.1, 0.2); c.mix.pose(basse(g), t, 0.24, 0, 0.05); if (k) c.mix.pose(pizz(proche(a.notes.slice(0, 3), g + 19)), t + 2 * T + flou(0.008), 0.26 * vivant(), -0.1, 0.2);
      for (const i of k === 0 ? [1] : b % 2 ? [1, 3] : [1, 2.5]) v.forEach((m, j) => c.mix.pose(pizz(m), t + i * T + j * 0.014 + flou(0.006), 0.1 * vivant(0.2), 0.3, 0.3));
      if (k) { c.mix.pose(frappeP('cadre'), t, 0.2 * vivant(), -0.05, 0.15); if (alea() < 0.7) c.mix.pose(frappeP('cadre'), t + 2.5 * T, 0.11 * vivant(), -0.05, 0.15); for (const i of [1, 3]) c.mix.pose(frappeP('doigts'), t + i * T + flou(0.005), 0.05 * vivant(), 0.2, 0.3); }
      if (k >= 2) for (let i = 1; i < 8; i += 2) if (alea() < 0.75) c.mix.pose(frappeP('oeuf'), t + i * T / 2, 0.034 * vivant(0.25), 0.45, 0.12); if (k === 3 && b % 4 === 3) [3, 3.5].forEach((i, j) => c.mix.pose(frappeP(j ? 'bois2' : 'bois'), t + i * T, 0.05, -0.45, 0.35)); }
    const R = [[[0, 0.5], [0.5, 0.5], [1, 1], [2.5, 0.5], [3, 1.5]], [[0, 1], [1.5, 0.5], [2, 0.5], [3, 2]], [[0.5, 0.5], [1, 0.5], [1.5, 1], [3, 0.5], [3.5, 1.5]], [[0, 0.75], [1, 0.75], [2, 0.5], [2.5, 0.5], [3, 2]]];
    plan.forEach(([, k], s) => { if (!k) return; const m = nouveauMotif(R), oc = (n, t, d, f) => c.mix.pose(ocarina(n, Math.max(0.16, Math.round(d * 0.85 * 20) / 20)), t + flou(0.008), 0.17 * f * vivant(0.08), 0.12, 0.45), ma = (n, t, d, f) => c.mix.pose(marimba(n), t + flou(0.008), 0.24 * f * vivant(), -0.3, 0.35);
      for (const [b, mo, qui] of [[0, m, oc], [2, varier(m), ma], [4, m, k === 3 ? oc : ma], [6, varier(varier(m)), k === 1 ? ma : oc]]) if (k > 1 || b % 4 === 0) chanter(mo, (s * 8 + b) * c.mes, c.temps, c.accordA, qui === oc ? 74 : 69, qui); });
    c.mix.final(1.7, 0.42); return c;
  },
  // Duel : cordes graves, pulsation sourde 3+3+2, tambours lointains, piano grave ; tension par l'harmonie, jamais par le volume ou l'aigu
  duel() {
    graine = 5150; const progs = { A: ['B:m9', 'G:maj9', 'E:m9', 'F#:phr'], B: ['G:lyd', 'A:add9', 'B:m9', 'B:m9'], C: ['E:m9', 'C:lyd', 'G:maj9', 'F#:phr'], D: ['B:m6', 'E:dom', 'G:maj9', 'F#:phr'] };
    const plan = [['A', 0], ['A', 1], ['C', 2], ['B', 1], ['D', 2], ['A', 3], ['C', 1], ['D', 0], ['B', 3], ['A', 2], ['C', 3], ['D', 1], ['B', 2], ['A', 0]], c = cadre({ tempo: 92, parAccord: 1, progs, sections: plan }), T = c.temps;
    poserNappe(c, cordes, 0.085, 47, 66, 4, 1, s => [0.8, 0.9, 1, 1.05][plan[s][1]], 0.5, 1, 1.4); poserNappe(c, nappe, 0.05, 59, 74, 3, 2, s => plan[s][1] > 1 ? 1 : 0.6, 0.5, 2, 2.4);
    for (let b = 0; b < c.n; b++) { const s = b >> 3, k = plan[s][1], a = c.acc[b], t = b * c.mes, g = grave(a, 35), haut = a.notes.slice(0, 3);
      for (let i = 0; i < 8; i++) { const fort = i === 0 || i === 3 || i === 6; if (!fort && (k === 0 || alea() < 0.35)) continue; c.mix.pose(basse(i === 6 && alea() < 0.4 ? proche(haut, g + 7) : g), t + i * T / 2 + flou(0.005), (fort ? 0.27 : 0.12) * vivant(), 0, 0.08); }
      if (k) { for (const [i, v] of [[0, 0.3], [1.5, 0.15], [3, 0.2]]) if (i === 0 || alea() < 0.8) c.mix.pose(frappeP('taiko'), t + i * T + flou(0.006), v * vivant(), i ? 0.2 : -0.1, 0.35); if (k > 1 && b % 2) c.mix.pose(frappeP('cadre'), t + 3.5 * T, 0.09, 0.35, 0.35); }
      if (k >= 2) { const v = voicing(a, null, 59, 74, 4), o = b % 2 ? [0, 2, 1, 3, 2, 1] : [0, 1, 2, 3, 1, 2]; [0, 1, 1.5, 2.5, 3, 3.5].forEach((i, j) => { if (alea() < 0.82) c.mix.pose(marimba(v[o[j]]), t + i * T + flou(0.006), 0.085 * vivant(0.2), 0.35, 0.4); }); }
      if (b % 2 === 0) { c.mix.pose(piano(g + 12), t + flou(), 0.2 * vivant(), -0.25, 0.45); } }
    const R = [[[0, 3], [3, 1], [4, 3.5]], [[0, 1.5], [1.5, 1.5], [3, 1], [4, 3.5]], [[1, 2], [3, 1], [4, 1.5], [5.5, 2]], [[0, 2], [2, 2], [4, 3.5]]];
    plan.forEach(([, k], s) => { if (!k) return; const m = nouveauMotif(R), vi = (n, t, d, f) => c.mix.pose(cordes(n), t, 0.13 * f, -0.15, 0.5, { duree: d * 0.96, att: 0.22, rel: 0.5 }), pi = (n, t, d, f) => c.mix.pose(piano(n), t + flou(), 0.27 * f * vivant(), 0.15, 0.5);
      for (const [b, mo] of [[0, m], [2, varier(m)], [4, m], [6, varier(varier(m))]]) if (k > 1 || b % 4 === 0) chanter(mo, (s * 8 + b) * c.mes, T, c.accordA, k === 2 ? 71 : 64, k === 2 ? pi : vi); });
    c.mix.final(2.8, 0.36); return c;
  },
};
const VOLUME = { accueil: -31, 'accueil-doux': -32, atelier: -30.5, manche: -30.5, duel: -30 }; // LUFS : modéré, égalisé entre les scènes
if (process.argv.includes('--justesse')) { // contrôle : écart de hauteur de chaque instrument, en centièmes de demi-ton
  for (const [nom, f] of Object.entries({ piano, pianoDoux, marimba, basse, guitare, pizz, nappe, cordes, ocarina: m => ocarina(m, 1) })) console.log(nom, [45, 57, 69].map(m => { const [b] = f(m), N = Math.min(b.length, SR * 0.6 | 0), d = 0.05 * SR | 0; let best = 0, bc = 0; for (let c = -60; c <= 60; c += 2) { const w = TAU * hz(m) * 2 ** (c / 1200) / SR; let x = 0, y = 0; for (let i = d; i < N; i++) { const h = 0.5 - 0.5 * Math.cos(TAU * (i - d) / (N - d)); x += b[i] * h * Math.cos(w * i); y += b[i] * h * Math.sin(w * i); } const p = x * x + y * y; if (p > best) { best = p; bc = c; } } return bc; }).join(' '));
  process.exit();
}
const args = process.argv.slice(2), iw = args.indexOf('--wav'), dossier = iw >= 0 ? args[iw + 1] : tmpdir(), noms = args.filter(x => MORCEAUX[x]);
mkdirSync(dossier, { recursive: true });
for (const nom of noms.length ? noms : Object.keys(MORCEAUX)) {
  cache.clear(); const { mix } = MORCEAUX[nom](), n = mix.n, d = Buffer.alloc(44 + n * 4), wav = join(dossier, `calme-${nom}.wav`), mp3 = `sons/musique/calme-${nom}.mp3`;
  d.write('RIFF', 0); d.writeUInt32LE(36 + n * 4, 4); d.write('WAVEfmt ', 8); d.writeUInt32LE(16, 16); d.writeUInt16LE(1, 20); d.writeUInt16LE(2, 22); d.writeUInt32LE(SR, 24); d.writeUInt32LE(SR * 4, 28); d.writeUInt16LE(4, 32); d.writeUInt16LE(16, 34); d.write('data', 36); d.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { d.writeInt16LE(Math.round(32767 * mix.l[i]), 44 + i * 4); d.writeInt16LE(Math.round(32767 * mix.r[i]), 46 + i * 4); }
  writeFileSync(wav, d);
  const finale = mix.boucle ? `highshelf=f=4500:g=-3,afade=t=in:d=0.8:curve=hsin,afade=t=out:st=${(n / SR - 1.6).toFixed(2)}:d=1.6:curve=hsin` : /* le navigateur laisse ~40 ms de vide en rebouclant : une respiration de fin de phrase le cache */ `afade=t=in:d=0.6,afade=t=out:st=${(n / SR - 5).toFixed(2)}:d=5,highshelf=f=4500:g=-3`;
  const I = +spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', wav, '-af', finale + ',ebur128=framelog=quiet', '-f', 'null', '-'], { maxBuffer: 1e9 }).stderr.toString().match(/I:\s+(-?[\d.]+) LUFS/)[1];
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-af', `${finale},volume=${(VOLUME[nom] - I).toFixed(2)}dB`, '-ar', '32000', '-c:a', 'libmp3lame', '-b:a', '64k', '-joint_stereo', '1', '-map_metadata', '-1', mp3]);
  console.log(nom, (n / SR).toFixed(0) + ' s', (mix.notes / (n / SR)).toFixed(1) + ' notes/s', 'LUFS brut', I);
}
