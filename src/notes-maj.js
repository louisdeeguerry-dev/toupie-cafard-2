// 27/12 : notes de mise à jour. Bouton « 📜 Nouveautés » de l'accueil ; page ui2 avec la croix ✕ ;
// la dernière note ouverte (avec sa date), les précédentes repliées ; point de couleur sur le bouton tant que
// la dernière note n'est pas lue (retenu dans l'appareil). Rien ne s'ouvre tout seul.
// Données : src/data/notes.js (fr et en). Tout couper : globalThis.__SANS_NOTES_MAJ = true.
import { NOTES, GROUPES_NOTES } from './data/notes.js';
import { langue } from './i18n.js';

export const CLE_NOTES_LUES = 'tc2-notes-maj-lue';
const sans = () => !!globalThis.__SANS_NOTES_MAJ;
const L = () => (langue === 'en' ? 'en' : 'fr');
const echap = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function dateNote(iso, l = L()) {
  const [a, m, j] = iso.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, j)).toLocaleDateString(l === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
const derniere = () => NOTES[0]?.id || '';
export function nonLue() {
  if (sans() || !NOTES.length) return false;
  try { return localStorage.getItem(CLE_NOTES_LUES) !== derniere(); } catch { return false; }
}
function marquerLue() { try { localStorage.setItem(CLE_NOTES_LUES, derniere()); } catch { /* stockage bloqué */ } }
export function majPoint() {
  const p = document.getElementById('pointNotes');
  if (p) p.classList.toggle('cache', !nonLue());
}

function htmlNote(n, l, ouverte) {
  const groupes = GROUPES_NOTES.map(g => {
    const lignes = n.lignes.filter(x => x.groupe === g.id);
    if (!lignes.length) return '';
    return `<div class="note-groupe" data-groupe="${g.id}"><h4>${g.icone} ${echap(g[l])}</h4><ul>${lignes.map(x => `<li>${echap(x[l])}</li>`).join('')}</ul></div>`;
  }).join('');
  return `<details class="note-maj plaque"${ouverte ? ' open' : ''} data-note="${echap(n.id)}"><summary><b>${echap(n.titre[l])}</b><span class="note-date">${echap(dateNote(n.date, l))}</span></summary>${groupes}</details>`;
}

export function ouvrirNotes() {
  if (sans()) return;
  document.getElementById('notesVoile')?.remove();
  const l = L();
  const v = document.createElement('div');
  v.className = 'voile menus notes-voile'; v.id = 'notesVoile'; v.style.zIndex = 41;
  v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('translate', 'no'); // déjà dans la bonne langue
  v.innerHTML = `<div class="panneau notes-panneau"><h2>📜 ${l === 'en' ? 'What\'s new' : 'Nouveautés'}</h2>
    <div class="notes-liste">${NOTES.map((n, i) => htmlNote(n, l, i === 0)).join('')}</div>
    <div class="actions"><button class="btn" id="notesOk" type="button">${l === 'en' ? 'Close' : 'Fermer'}</button></div></div>
    <button class="croix-accueil" type="button" aria-label="${l === 'en' ? 'Close' : 'Fermer'}" title="${l === 'en' ? 'Close' : 'Fermer'}">✕</button>`;
  document.body.appendChild(v);
  const fermer = () => v.remove();
  v.querySelector('#notesOk').onclick = v.querySelector('.croix-accueil').onclick = fermer;
  v.onclick = e => { if (e.target === v) fermer(); };
  marquerLue(); majPoint();
}

export function brancherNotes() {
  const b = document.getElementById('boutonNotes');
  if (!b) return;
  if (sans() || !NOTES.length) { b.remove(); return; }
  b.addEventListener('click', ouvrirNotes);
  majPoint();
  placerNotes();
  if (typeof ResizeObserver === 'function') { const ro = new ResizeObserver(placerNotes); for (const id of RONDS) { const e = document.getElementById(id); if (e) ro.observe(e); } ro.observe(b); }
  addEventListener('resize', placerNotes);
}

// Accueil ui2 : le rond 📜 se range sous le dernier rond visible de la colonne de droite (🎯, 🏅 et Discord quand il est rond,
// ce qui dépend du rang du joueur et de la taille de l'écran).
const RONDS = ['entrainement', 'boutonLadder', 'discordAccueil'];
function placerNotes() {
  const b = document.getElementById('boutonNotes');
  if (!b) return;
  if (!document.documentElement.classList.contains('ui2') || !b.offsetParent) { b.style.top = ''; return; }
  const haut = b.offsetParent.getBoundingClientRect().top, droite = b.getBoundingClientRect().right;
  let bas = 0;
  for (const id of RONDS) {
    const r = document.getElementById(id)?.getBoundingClientRect();
    if (r && r.width && r.width <= 64 && Math.abs(r.right - droite) < 8) bas = Math.max(bas, r.bottom - haut);
  }
  b.style.top = bas ? Math.round(bas + 10) + 'px' : '';
}
