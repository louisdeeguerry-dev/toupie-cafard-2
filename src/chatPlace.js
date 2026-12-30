// 30/12 (Louis : « il faut que le chat soit déplaçable, modulable ») : place, taille et réglages choisis par le joueur pour la fenêtre de chat et son bouton 💬.
// Une fois choisie, la place automatique (src/chatOnglets.js, placeLibre) ne la bouge plus : on la ramène seulement dans l'écran.
// Ancien comportement (place automatique seulement) : globalThis.__CHAT_FIXE_30_12 = true
import { CHAT_AVANT } from './chatOnglets.js';
export const CHAT_FIXE = CHAT_AVANT || !!globalThis.__CHAT_FIXE_30_12;
export const MINI = { w: 230, h: 112 };

// ---- Mémoire de l'appareil : { 'accueil:portrait': { fen, bulle, fond, txt }, 'partie:paysage': … }
const CLE = 'tc2-chat-place'; let memoire = null;
const tout = () => { if (!memoire) { try { memoire = JSON.parse(localStorage.getItem(CLE)); } catch { /* illisible : comme neuf */ } if (!memoire || typeof memoire !== 'object' || Array.isArray(memoire)) memoire = {}; } return memoire; };
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memoire)); } catch { /* cette fois seulement */ } };
export const choix = s => { const c = tout()[s]; return c && typeof c === 'object' ? c : {}; };
export function choisir(s, quoi) { tout()[s] = { ...choix(s), ...quoi }; garder(); }
export function oublierChoix(s) { delete tout()[s]; garder(); }

// ---- Place retenue par rapport au bord le plus proche (d : droite, b : bas), puis ramenée dans l'écran du moment
const entre = (x, a, b) => Math.max(a, Math.min(x, b));
export const ancrer = (r, W = innerWidth, H = innerHeight) => { const d = W - r.x - r.w < r.x, b = H - r.y - r.h < r.y; return { d, x: Math.round(d ? W - r.x - r.w : r.x), b, y: Math.round(b ? H - r.y - r.h : r.y), w: Math.round(r.w), h: Math.round(r.h) }; };
export function placeChoisie(a, taille, W = innerWidth, H = innerHeight) { // taille : fixe (bouton) ; sinon celle du joueur
  if (!a || ![a.x, a.y].every(Number.isFinite) || (!taille && ![a.w, a.h].every(Number.isFinite))) return null;
  const w = taille || entre(a.w, Math.min(MINI.w, W), W), h = taille || entre(a.h, Math.min(MINI.h, H), H);
  return { x: entre(a.d ? W - a.x - w : a.x, 0, W - w), y: entre(a.b ? H - a.y - h : a.y, 0, H - h), w, h };
}

// ---- Gestes, souris et doigt : un toucher reste un toucher, un glissé de plus de 6 px déplace ou étire. Une seule mise à jour par image.
let geste = null, image = 0, avaler = false;
export const gesteEnCours = () => !!geste?.actif;
export function annulerGeste() { if (!geste) return; const g = geste; geste = null; cancelAnimationFrame(image); image = 0; g.el.classList.remove('prise'); for (const [n, f] of ECOUTES) removeEventListener(n, f, true); }
function appliquer() {
  image = 0; const g = geste; if (!g) return; const { r, dx, dy } = g, bas = g.bas();
  const n = g.etirer ? { x: r.left, y: r.top, w: entre(r.width + dx, Math.min(MINI.w, innerWidth), innerWidth - r.left), h: entre(r.height + dy, Math.min(MINI.h, bas), bas - r.top) }
    : { x: entre(r.left + dx, 0, innerWidth - r.width), y: entre(r.top + dy, 0, bas - r.height), w: r.width, h: r.height };
  g.fait = n; const s = g.el.style; if (g.etirer) { s.width = n.w + 'px'; s.height = n.h + 'px'; } else { s.left = n.x + 'px'; s.top = n.y + 'px'; } g.pendant?.(n);
}
function bouger(e) {
  const g = geste; if (!g || e.pointerId !== g.id) return; g.dx = e.clientX - g.x; g.dy = e.clientY - g.y;
  if (!g.actif) {
    if (Math.hypot(g.dx, g.dy) <= 6) return;
    if (g.defile && Math.abs(g.dx) >= Math.abs(g.dy)) return annulerGeste(); // au doigt, onglets trop nombreux : de côté, ils défilent
    g.actif = true; g.el.classList.add('prise'); g.debut?.(); try { g.zone.setPointerCapture(g.id); } catch { /* pointeur déjà parti */ }
  }
  image ||= requestAnimationFrame(appliquer);
}
function finir(e) { // lâché, ou repris par le téléphone (pointercancel) : elle reste où elle est
  const g = geste; if (!g || e.pointerId !== g.id) return; if (g.actif) { avaler = true; if (image) { cancelAnimationFrame(image); appliquer(); } }
  annulerGeste(); if (g.actif && g.fait) g.fin(g.fait);
}
const ECOUTES = [['pointermove', bouger], ['pointerup', finir], ['pointercancel', finir]];
export function attraper(zone, o) { // o : el, etirer, defile(e), bas(), debut(), pendant(r), fin(r)
  zone.addEventListener('pointerdown', e => {
    avaler = false; if (e.button || o.el.classList.contains('cache') || (geste && geste.id !== e.pointerId)) return; annulerGeste();
    geste = { ...o, zone, id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, r: o.el.getBoundingClientRect(), defile: e.pointerType !== 'mouse' && !!o.defile?.(e) };
    for (const [n, f] of ECOUTES) addEventListener(n, f, true);
  });
  o.el.addEventListener('click', e => { if (avaler && e.detail) { e.stopImmediatePropagation(); e.preventDefault(); } avaler = false; }, true); // la fin d'un glissé n'est pas un toucher
}
