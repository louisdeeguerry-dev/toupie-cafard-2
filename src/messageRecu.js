// 30/12 (Louis : « ajouter un petit son plus effet visuel pour qu'on voie quand on reçoit un message ») : son, éclat et bandeau d'un message d'ami.
// Quand et pour qui : src/communaute.js. Ici, seulement ce qu'on voit et ce qu'on entend. Avant : globalThis.__SANS_MESSAGE_RECU_30_12 = true
import { sfx } from './audio.js';
import { obstacles, placeLibre } from './chatOnglets.js';
export const RECU = !globalThis.__SANS_MESSAGE_RECU_30_12;
const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const visible = e => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';

let sonne = -1e9;
export function sonner() { if (performance.now() - sonne < 3000) return; sonne = performance.now(); try { sfx.messageRecu(); } catch { /* sans son */ } } // plusieurs messages d'un coup : un seul son

// Une seule pulsation, puis plus rien (la pastille, elle, reste). Mouvement réduit : une lueur fixe, sans grossir ni clignoter.
export function eclat(e, genre = 'pulse') {
  if (!e?.animate) return; const L = 'inset 0 0 0 2px #ffd27a, 0 0 14px 3px #ffd27acc', R = 'inset 0 0 0 2px #ffd27a00, 0 0 14px 3px #ffd27a00';
  if (genre === 'ligne') return void e.animate([{ backgroundColor: '#ffd27a55' }, { backgroundColor: '#ffd27a00' }], { duration: 1200, easing: 'ease-out' });
  if (calme()) return void e.animate([{ boxShadow: L }, { boxShadow: L }], { duration: 1500 });
  const gros = genre === 'bulle' ? 1.28 : 1;
  e.animate([{ boxShadow: R, transform: 'scale(1)' }, { boxShadow: L, transform: `scale(${gros})`, offset: .25 }, { boxShadow: L, transform: 'scale(1)', offset: .6 }, { boxShadow: R, transform: 'scale(1)' }], { duration: 1100, easing: 'ease-out' });
}

// Chat caché : petit bandeau en haut, là où il ne couvre aucun bouton. Pseudo et message posés comme du texte, jamais comme du HTML ni traduits.
let fin = 0;
export function cacherBandeau() { clearTimeout(fin); document.getElementById('messageBandeau')?.remove(); }
export function bandeau(pseudo, message, ouvrir) {
  cacherBandeau();
  const b = document.createElement('button'), q = document.createElement('b'), m = document.createElement('span'), i = document.createElement('i');
  b.type = 'button'; b.id = 'messageBandeau'; i.textContent = '💬'; i.setAttribute('aria-hidden', 'true');
  if (pseudo) { q.textContent = pseudo; q.translate = false; } else q.textContent = 'Nouveau message d\'un ami';
  m.textContent = message || ''; m.translate = false; b.append(i, q, m); if (calme()) b.classList.add('fixe');
  b.addEventListener('click', () => { cacherBandeau(); ouvrir(); }); document.body.append(b);
  const w = b.offsetWidth, h = b.offsetHeight, pref = { x: (innerWidth - w) / 2, y: innerWidth > 720 ? 14 : 66 }, p = placeLibre([[w, h]], pref, obstacles([b]));
  const { x, y } = p && p.y < innerHeight / 3 ? p : pref; b.style.left = Math.round(x) + 'px'; b.style.top = Math.round(y) + 'px';
  let dit = document.getElementById('messageDit'); if (!dit) { dit = document.createElement('div'); dit.id = 'messageDit'; dit.setAttribute('role', 'status'); document.body.append(dit); } dit.textContent = b.textContent; // lecteur d'écran
  fin = setTimeout(cacherBandeau, 3800);
}
