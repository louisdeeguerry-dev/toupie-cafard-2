// 28/12 (Louis : « dans le tutoriel, il faut vraiment faire une pause pendant le premier lancer pour lui expliquer comment marche le coup de pouce…
// un dessin d'une main, d'un trait et qu'on voit le déplacement »). Au 1er lancer du tutoriel, environ 1 s après le départ, le jeu se fige (main.js, boucle :
// dt = 0) et un dessin montre le geste : une main (téléphone) ou une souris (PC) trace un trait à côté de la toupie, puis une toupie fantôme prend le chemin
// que la vraie prendrait (vitesse du moment + poussée, physics.js). Le vrai geste repart tout de suite ; « Continuer » après 8 s pour ne bloquer personne.
// Une seule fois par tutoriel (tutoriel.js, pauseVue). Ancien tutoriel, une bulle pendant que la toupie file : globalThis.__TUTO_POUCE_SANS_PAUSE = true
import * as THREE from 'three';
import { renderer, camera } from './scene.js';
import { ARENE_R } from './config.js';
import { avecFond } from './horlogeFond.js';
import { partie, pouceEtat } from './match.js';
import { poussee, enJeu, seuilDe } from './physics.js';
import { tutoriel, TEXTES_PAUSE_POUCE as TX } from './tutoriel.js';

const TACTILE = !!window.matchMedia?.('(pointer: coarse)').matches, FIXE = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const AGE = 1, APRES_CONTINUER = 8, BOUCLE = 2.4; // secondes
const T_APPUI = 0.3, T_TRAIT = 1.05, T_LEVE = 1.25, T_FANTOME = 2.1; // une boucle : appui, trait, relâché, trajet du fantôme, fondu
const S = { pause: false, temps: 0, attente: 0, vu: 0, phase: 0, plan: null, taille: '', recadre: 0, trait: null };

const style = document.createElement('style');
style.textContent = `
#pausePouce { position: fixed; inset: 0; z-index: 10; pointer-events: none; animation: ppEntree .25s ease-out; }
@keyframes ppEntree { from { opacity: 0; } }
#pausePouce svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
#pausePouce .pp-texte { position: absolute; left: 50%; top: 72px; transform: translateX(-50%); box-sizing: border-box; width: max-content; max-width: min(520px, calc(100vw - 24px)); padding: 12px 18px;
  border-radius: 14px; background: rgba(20, 24, 40, .94); color: #fff; text-align: center; font-size: 19px; line-height: 1.3; box-shadow: 0 6px 22px rgba(0,0,0,.45); }
#pausePouce .pp-texte small { display: block; margin-top: 4px; font-size: 14px; color: #9fe8ff; font-weight: 700; }
#pausePouce button { position: absolute; left: 50%; bottom: calc(64px + env(safe-area-inset-bottom)); transform: translateX(-50%); min-height: 40px; min-width: 96px; padding: 6px 16px; border-radius: 999px;
  border: 1px solid rgba(255,255,255,.35); background: rgba(20, 24, 40, .85); color: #dfe6f2; font: 600 14px system-ui, sans-serif; cursor: pointer; pointer-events: auto; }
@media (max-width: 720px) { #pausePouce .pp-texte { top: 64px; font-size: 17px; padding: 10px 14px; } #pausePouce button { bottom: calc(150px + env(safe-area-inset-bottom)); } }
@media (prefers-reduced-motion: reduce) { #pausePouce { animation: none; } }`;
document.head.appendChild(style);

// Le bout de l'index (main) et la pointe du curseur (souris) sont à (0, 0)
const MAIN = `<g class="pp-main" stroke="#3a2417" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
  <path d="M-9 82 L-9 108 L37 108 L37 82 Z" fill="#3f8fd2"/><path d="M-9 90 H37" stroke="#fff" stroke-width="3" opacity=".8"/>
  <path d="M-7 8 C-7 -3 8 -3 8 8 L8 37 C10 31 20 32 21 40 C23 34 32 36 32 44 C35 40 42 42 42 50 L42 62 C42 76 37 80 37 86 L-7 86 C-9 78 -17 70 -24 58 C-29 50 -20 44 -14 50 L-7 57 Z" fill="#ffd2a6"/>
  <path d="M8 37 V52 M21 41 V54 M32 45 V55" fill="none"/><path d="M-3.5 7 C-3.5 1.5 4.5 1.5 4.5 7 V10 H-3.5 Z" fill="#ffeadb" stroke-width="1.2"/></g>`;
const SOURIS = `<path d="M0 0 L0 25 L6 19.5 L10.5 29 L15 27 L10.7 17.8 L18.5 17.5 Z" fill="#fff" stroke="#1b1b26" stroke-width="2" stroke-linejoin="round"/>
  <g transform="translate(40 26)" stroke="#1b1b26" stroke-width="2.2"><path d="M14 0 C14 -10 24 -8 24 -18" fill="none" stroke="#e8ecf4"/><rect x="0" y="0" width="28" height="42" rx="14" fill="#f4f6fb"/>
  <path class="pp-clic" d="M14 0 A14 14 0 0 0 0 14 V17 H14 Z" fill="#f4f6fb"/><path d="M0 17 H28 M14 0 V17" fill="none"/><rect x="12" y="5" width="4" height="8" rx="2" fill="#1b1b26" stroke="none"/></g>`;
const TOUPIE = `<circle r="1" fill="#9fe8ff" opacity=".35"/><g class="pp-rotor"><path d="${[0, 1, 2].map(k => { const a = k * 2 * Math.PI / 3, p = (r, d) => `${(r * Math.cos(a + d)).toFixed(3)} ${(r * Math.sin(a + d)).toFixed(3)}`;
  return `M${p(.55, -.6)} L${p(1.05, .1)} A1.05 1.05 0 0 1 ${p(1.05, .75)} L${p(.55, .9)} Z`; }).join(' ')}" fill="#e9fbff" stroke="#1b6f95" stroke-width=".06"/></g>
  <circle r=".62" fill="#5cc4ec" stroke="#1b6f95" stroke-width=".08"/><circle r=".22" fill="#fff" stroke="#1b6f95" stroke-width=".06"/>`;
let el = null, q = null;
function creer() {
  el = document.createElement('div'); el.id = 'pausePouce';
  el.innerHTML = `<svg aria-hidden="true"><defs><radialGradient id="ppTrou"><stop offset=".55" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient>
    <mask id="ppMasque" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="#fff"/><circle class="pp-trou" fill="url(#ppTrou)"/></mask>
    <marker id="ppFleche" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#ffd54a" stroke="#4a3200" stroke-width=".8"/></marker></defs>
    <rect width="100%" height="100%" fill="#070a14" opacity=".5" mask="url(#ppMasque)"/>
    <circle class="pp-anneau" fill="none" stroke="#9fe8ff" stroke-width="3"/>
    <path class="pp-sans" fill="none" stroke="#e6e6ee" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 9" opacity=".55"/>
    <path class="pp-chemin" fill="none" stroke="#9fe8ff" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 13"/>
    <g class="pp-fantome">${TOUPIE}</g>
    <path class="pp-bord" fill="none" stroke="#4a3200" stroke-width="12" stroke-linecap="round" opacity=".55"/><path class="pp-trait" fill="none" stroke="#ffd54a" stroke-width="7" stroke-linecap="round" marker-end="url(#ppFleche)"/>
    <circle class="pp-onde" fill="none" stroke="#fff" stroke-width="3"/><g class="pp-geste">${TACTILE ? MAIN : SOURIS}</g></svg>
    <div class="pp-texte" role="status"><b>${TX[0]}</b><small>${TX[1]}</small></div>`;
  document.body.appendChild(el);
  q = Object.fromEntries(['trou', 'anneau', 'sans', 'chemin', 'fantome', 'rotor', 'bord', 'trait', 'onde', 'geste', 'clic', 'texte'].map(n => [n, el.querySelector('.pp-' + n)]));
}

const _v = new THREE.Vector3();
function ecran(x, z, y = 0) { // point du plateau → pixels de la page
  const r = renderer.domElement.getBoundingClientRect(); _v.set(x, y, z).project(camera);
  return { x: r.left + (_v.x + 1) / 2 * r.width, y: r.top + (1 - _v.y) / 2 * r.height };
}
const maToupie = () => (partie.mesToupies || []).find(t => enJeu(t) && !t.pouceFait);

// Chemin de la toupie si le geste partait vers (dx, dz) : élan du moment + poussée, freiné comme dans physics.js, jusqu'au bord (au plus 1 s)
function chemin(t, dx, dz, a = poussee(t)) {
  const vx = t.vx + dx * a, vz = t.vz + dz * a, v = Math.hypot(vx, vz) || 1e-9, perte = Math.max(0, (t.vitLancer ?? t.s.vitesse) * (t.s.perteDepl || 0)), L = [{ x: t.x, z: t.z }];
  let d = 0; for (let i = 1; i <= 25; i++) { d += Math.max(0, v - perte * i * 0.04) * 0.04; const x = t.x + vx / v * d, z = t.z + vz / v * d; if (Math.hypot(x, z) > ARENE_R - t.s.rayon) break; L.push({ x, z }); }
  return { pts: L, wx: vx / v, wz: vz / v, d: Math.hypot(L.at(-1).x - t.x, L.at(-1).z - t.z) };
}
// Le sens du trait montré : celui où la toupie change nettement de direction ET part vraiment du côté du trait, avec de la place à l'écran
function choisirPlan(t) {
  const W = innerWidth, H = innerHeight, b = el.querySelector('.pp-texte').getBoundingClientRect(), haut = b.bottom + 12, bas = H - (W > 720 ? 70 : 150), o = ecran(t.x, t.z), R = Math.abs(ecran(t.x + t.s.rayon, t.z).x - ecran(t.x - t.s.rayon, t.z).x) / 2;
  const libre = (p, m) => p.x > m && p.x < W - m && p.y > haut + m * 0.6 && p.y < bas - m * 0.4, v = Math.hypot(t.vx, t.vz), long = Math.min(150, Math.max(90, 0.3 * Math.min(W, H)));
  const net = Math.min(0.7, 0.85 * Math.asin(Math.min(1, poussee(t) / Math.max(v, 1e-6)))); // virage visé : 40°, ou presque le plus grand possible si la toupie file (la poussée s'ajoute à son élan)
  let mieux = null;
  for (let k = 0; k < 48; k++) {
    const an = k / 48 * 2 * Math.PI, dx = Math.cos(an), dz = Math.sin(an), c = chemin(t, dx, dz), fin = ecran(c.pts.at(-1).x, c.pts.at(-1).z), trajet = Math.hypot(fin.x - o.x, fin.y - o.y);
    const ecart = Math.acos(Math.max(-1, Math.min(1, c.wx * dx + c.wz * dz))), tourne = v > 0.02 ? Math.acos(Math.max(-1, Math.min(1, (c.wx * t.vx + c.wz * t.vz) / v))) : Math.PI / 2;
    const base = 1.4 * Math.min(1, tourne / net) - 0.6 * ecart * ecart - 4 * Math.max(0, ecart - 1.05) + 1.2 * Math.min(1, trajet / (4 * R)) - (libre(fin, R) ? 0 : 1); // vrai virage, sans trop s'écarter du trait
    // le trait : même direction sur le plateau, à côté de la toupie, hors de son chemin
    for (const cote of [-1, 1]) for (const loin of [2.6, 3.4, 4.4]) {
      const e = loin * t.s.rayon * cote, mx = t.x - dz * e, mz = t.z + dx * e, m = ecran(mx, mz), u = ecran(mx + dx * 0.05, mz + dz * 0.05), l = 0.05 * long / (Math.hypot(u.x - m.x, u.y - m.y) || 1) / 2;
      const A = [mx - dx * l, mz - dz * l], B = [mx + dx * l, mz + dz * l], a = ecran(...A), z = ecran(...B);
      const gene = Math.min(...[a, m, z].flatMap(p => c.pts.map(q0 => { const s = ecran(q0.x, q0.z); return Math.hypot(s.x - p.x, s.y - p.y); }))); // distance du trait au chemin du fantôme
      const note = base - (libre(a, 24) ? 0 : 1) - (libre(z, 24) ? 0 : 1) - (Math.max(Math.hypot(...A), Math.hypot(...B)) < ARENE_R ? 0 : 0.3) - (gene < 1.6 * R ? 1 : 0) - 0.04 * loin;
      if (!mieux || note > mieux.note) mieux = { note, dx, dz, A, B, c, tourne, ecart, trajet: trajet / R };
    }
  }
  mieux.sans = chemin(t, 0, 0, 0).pts; // où elle irait sans le geste (petits points gris)
  return mieux;
}
const doux = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
function dessiner(t) {
  const p = S.plan, fixe = FIXE(), f = fixe ? T_FANTOME : S.phase, o = ecran(t.x, t.z, 0.012), larg = Math.abs(ecran(t.x + t.s.rayon, t.z, 0.012).x - ecran(t.x - t.s.rayon, t.z, 0.012).x) / 2, plat = Math.abs(ecran(t.x, t.z + t.s.rayon, 0.012).y - ecran(t.x, t.z - t.s.rayon, 0.012).y) / 2 / larg;
  const at = (e, o0) => { for (const k in o0) e.setAttribute(k, o0[k]); }, a = ecran(...p.A), b = ecran(...p.B);
  at(q.trou, { cx: o.x, cy: o.y, r: larg * 2.4 }); at(q.anneau, { cx: o.x, cy: o.y, r: larg * 1.35 });
  const s = ecran(p.sans.at(-1).x, p.sans.at(-1).z, 0.012); at(q.sans, { d: `M${o.x.toFixed(1)} ${o.y.toFixed(1)} L${s.x.toFixed(1)} ${s.y.toFixed(1)}` });
  const demo = !S.trait, fondu = fixe ? 1 : 1 - doux((f - T_FANTOME) / (BOUCLE - T_FANTOME));
  // le trait (celui du joueur dès qu'il appuie, sinon celui de la démonstration)
  const kt = doux((f - T_APPUI) / (T_TRAIT - T_APPUI)), d = S.trait || { a, b: { x: a.x + (b.x - a.x) * kt, y: a.y + (b.y - a.y) * kt } }, vu = Math.hypot(d.b.x - d.a.x, d.b.y - d.a.y) > 6;
  for (const e of [q.bord, q.trait]) at(e, { d: `M${d.a.x.toFixed(1)} ${d.a.y.toFixed(1)} L${d.b.x.toFixed(1)} ${d.b.y.toFixed(1)}`, visibility: vu ? 'visible' : 'hidden' });
  q.trait.style.opacity = demo ? fondu : 1; q.bord.style.opacity = demo ? 0.55 * fondu : 0.55;
  // la main ou la souris : elle appuie, suit le trait, puis se lève
  const leve = demo ? (f < T_APPUI ? 1 - doux(f / T_APPUI) : fixe ? 0 : doux((f - T_TRAIT) / (T_LEVE - T_TRAIT))) : 1, appuie = demo && (fixe || (f > T_APPUI * 0.8 && f < T_TRAIT));
  at(q.geste, { transform: `translate(${d.b.x.toFixed(1)} ${(d.b.y - 16 * leve).toFixed(1)}) scale(${(TACTILE ? 0.95 : 1.1) * (appuie ? 0.94 : 1)})` });
  q.geste.style.opacity = demo ? (f > T_LEVE && !fixe ? 1 - doux((f - T_LEVE) / 0.25) : 1) : 0; if (q.clic) q.clic.setAttribute('fill', appuie ? '#ffd54a' : '#f4f6fb');
  const kr = demo && !fixe ? (f < T_TRAIT ? (f - T_APPUI * 0.8) / 0.4 : (f - T_TRAIT) / 0.3) : -1, or = f < T_TRAIT ? a : b;
  at(q.onde, { cx: or.x, cy: or.y, r: 8 + 22 * Math.max(0, Math.min(1, kr)) }); q.onde.style.opacity = kr > 0 && kr < 1 ? 1 - kr : 0;
  // la toupie fantôme : de la vraie position, sur le vrai chemin
  const kf = demo ? doux((f - T_LEVE) / (T_FANTOME - T_LEVE)) : 0, P = p.c.pts, i = kf * (P.length - 1), i0 = Math.floor(i), i1 = Math.min(P.length - 1, i0 + 1), g = ecran(P[i0].x + (P[i1].x - P[i0].x) * (i - i0), P[i0].z + (P[i1].z - P[i0].z) * (i - i0), 0.012);
  at(q.fantome, { transform: `translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) scale(${larg.toFixed(2)} ${(larg * plat).toFixed(2)})` }); q.fantome.style.opacity = kf > 0 ? 0.92 * fondu : 0;
  q.rotor.setAttribute('transform', `rotate(${(fixe ? 0 : S.temps * 540 % 360).toFixed(0)})`);
  at(q.chemin, { d: `M${o.x.toFixed(1)} ${o.y.toFixed(1)} L${g.x.toFixed(1)} ${g.y.toFixed(1)}` }); q.chemin.style.opacity = kf > 0.02 ? fondu : 0;
}

// Le trait du joueur, dessiné sous son doigt (le geste lui-même : coupDePouce.js)
const sur = e => S.pause && e.isPrimary && e.target === renderer.domElement;
addEventListener('pointerdown', e => { if (sur(e) && !(e.button > 0)) S.trait = { id: e.pointerId, a: { x: e.clientX, y: e.clientY }, b: { x: e.clientX, y: e.clientY } }; });
addEventListener('pointermove', e => { if (S.trait?.id === e.pointerId) S.trait.b = { x: e.clientX, y: e.clientY }; });
document.addEventListener('visibilitychange', () => { if (avecFond() && S.trait) { S.trait = null; S.phase = 0; } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (S.trait?.id === e.pointerId) { S.trait = null; S.phase = 0; } });

function finir() { S.pause = false; S.trait = null; el?.remove(); el = null; partie.horloge = null; } // horloge des minuteurs : elle repart d'ici, la pause ne compte pas
const continuer = () => { if (S.pause) { finir(); tutoriel.finPausePouce(); } };

// Appelé au début de chaque image (main.js, boucle). true : le jeu est figé.
export function pausePouce(dtReel, enPartie) {
  const t = enPartie && tutoriel.attendPausePouce && partie.tuto && partie.type === 'cafards' && !(partie.attenteRelance > 0) && pouceEtat() === 'dispo' ? maToupie() : null;
  if (!t) { if (S.pause) finir(); return false; } // geste fait, partie quittée, tutoriel arrêté… : rien ne reste figé
  if (!S.pause) {
    const seuil = seuilDe(t), marge = (t.rotation - seuil) / Math.max(1e-6, t.rotationMax - seuil);
    if (t.age < AGE && marge > 0.4) return false;
    Object.assign(S, { pause: true, temps: 0, attente: 0, vu: 0, phase: 0, plan: null, recadre: 0, taille: '', trait: null }); creer();
  }
  const ici = performance.now(); if (S.vu && !document.hidden) S.attente += (ici - S.vu) / 1000; S.vu = ici; // 29/12 : « Continuer » à l'horloge réelle (dtReel est plafonné : 8 s en duraient 32 à 5 images/s)
  S.temps += dtReel; if (!S.trait) S.phase = (S.phase + dtReel) % BOUCLE; S.recadre = Math.max(0, S.recadre - dtReel);
  const taille = innerWidth + 'x' + innerHeight; if (S.taille && S.taille !== taille) S.recadre = 2.5; // téléphone retourné : la caméra se recadre, le jeu reste figé
  if (S.taille !== taille || S.recadre > 0 || !S.plan) { S.taille = taille; S.plan = choisirPlan(t); }
  const menu = document.getElementById('pause'); el.style.visibility = menu && !menu.classList.contains('cache') ? 'hidden' : '';
  dessiner(t);
  if (S.attente > APRES_CONTINUER && !el.querySelector('button')) { const b = document.createElement('button'); b.type = 'button'; b.textContent = TX[2]; b.onclick = continuer; el.appendChild(b); }
  return true;
}
document.addEventListener('visibilitychange', () => { S.vu = 0; }); // onglet caché : ce temps ne compte pas
export const recadrePause = () => S.recadre > 0;
export const _essaiPause = S; // pour outils/tuto-pause-ecran.mjs
