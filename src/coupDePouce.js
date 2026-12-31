// 26/12 (Louis) : le Coup de pouce. Une fois par lancer, pendant que ses toupies tournent, on glisse le doigt ou la souris sur le
// plateau : elles repartent dans cette direction (match.js, utiliserPouce ; physics.js, coupDePouce). Ici : le geste, le repère 👆
// et l'aide de la première fois. Le geste ne se prend que quand le lanceur est rangé (jamais pendant la visée) et seulement sur le
// plateau (les boutons, 🎥 compris, ne sont pas le plateau).
// 26/12 : sans le Coup de pouce (ni geste, ni stat, ni bots, ni modèle des simulations) : globalThis.__SANS_COUP_DE_POUCE = true.
import { renderer } from './scene.js';
import { avecFond } from './horlogeFond.js';
import { lanceur, versBureau } from './launcher.js';
import { pouceEtat, poucesRestants, utiliserPouce } from './match.js';

const SEUIL_PX = 28; // longueur du trait avant que le geste parte (un simple appui ne fait rien)
// 27/12 : nouvelle règle (élan ajouté, au relâchement) : l'aide courte revient une fois, même pour qui avait vu l'ancienne ;
// pas pendant le tutoriel, qui l'apprend en le faisant (tutoriel.js)
const CLE_AIDE = globalThis.__POUCE_AVANT_27_12 ? 'tc2-aide-pouce' : 'tc2-aide-pouce-27-12';
window.__pouceEtat = pouceEtat; // pour la bulle du tutoriel
const canvas = renderer.domElement;
let geste = null;

const style = document.createElement('style');
style.textContent = `
#pouceRepere { position: fixed; left: 12px; bottom: 62px; z-index: 13; min-height: 40px; display: flex; align-items: center; gap: 6px; padding: 6px 12px;
  border-radius: 999px; background: rgba(20, 24, 40, .78); color: #fff; font-weight: 800; font-size: 15px; pointer-events: none; transition: opacity .25s, filter .25s; }
#pouceRepere.utilise { opacity: .45; filter: grayscale(1); }
#pouceRepere.pret { animation: poucePret 1.2s ease-in-out infinite; }
@keyframes poucePret { 50% { transform: translateY(-2px); box-shadow: 0 0 12px rgba(159, 232, 255, .7); } }
#pouceAide { position: fixed; left: 12px; bottom: 110px; z-index: 14; max-width: min(320px, calc(100vw - 24px)); padding: 10px 12px; border-radius: 12px;
  background: rgba(20, 24, 40, .92); color: #fff; font-size: 14px; line-height: 1.35; pointer-events: none; box-shadow: 0 4px 16px rgba(0,0,0,.35); }
.pop.pouce { color: #9fe8ff; font-size: 26px; }
@media (max-width: 700px) { #pouceRepere { left: 8px; bottom: 112px; font-size: 14px; padding: 6px 10px; } #pouceAide { left: 8px; bottom: 160px; } }
`;
document.head.appendChild(style);
const repere = document.createElement('div');
repere.id = 'pouceRepere'; repere.className = 'cache'; repere.setAttribute('aria-live', 'polite');
repere.textContent = '👆 Coup de pouce';
document.body.appendChild(repere);
let aide = null, aideFin = 0, texteRepere = '👆 Coup de pouce';
function montrerAide() {
  if (!globalThis.__POUCE_AVANT_27_12 && window.__tutoActif?.()) return;
  try { if (localStorage.getItem(CLE_AIDE)) return; localStorage.setItem(CLE_AIDE, '1'); } catch { return; }
  aide = document.createElement('div'); aide.id = 'pouceAide';
  aide.textContent = globalThis.__POUCE_AVANT_27_12 ? 'Coup de pouce ! Une fois par lancer, glisse le doigt ou la souris sur le plateau : tes toupies repartent dans cette direction.'
    : 'Coup de pouce ! Quand tu veux, une fois par lancer : trace un trait sur le plateau et relâche. Cet élan s\'ajoute à celui de tes toupies.';
  document.body.appendChild(aide); aideFin = performance.now() + 6000;
}

canvas.addEventListener('pointerdown', e => {
  if (lanceur.actif || e.button > 0 || !e.isPrimary || pouceEtat() !== 'dispo') return;
  const p = versBureau(e);
  geste = p ? { id: e.pointerId, cx: e.clientX, cy: e.clientY, x: p.x, z: p.z } : null;
});
// 27/12 (Louis : « tout ce qui compte, c'est le premier point et le dernier point ») : le geste part au RELÂCHEMENT, dans la direction
// premier point → dernier point (le dessin entre les deux ne compte pas). Trait trop court ou geste annulé : rien ne part, il reste disponible.
// Ancienne règle (départ dès les premiers pixels) : globalThis.__POUCE_AVANT_27_12 = true
const auRelache = () => !globalThis.__POUCE_AVANT_27_12;
canvas.addEventListener('pointermove', e => {
  if (!geste || e.pointerId !== geste.id) return;
  if (lanceur.actif || pouceEtat() !== 'dispo') { geste = null; return; }
  if (auRelache()) return;
  if (Math.hypot(e.clientX - geste.cx, e.clientY - geste.cy) < SEUIL_PX) return;
  const p = versBureau(e), g = geste; geste = null;
  if (p && utiliserPouce(p.x - g.x, p.z - g.z)) window.__tuto?.('pouce');
});
// Relâché n'importe où (même hors du plateau) : écouté sur la fenêtre
addEventListener('pointerup', e => {
  if (!geste || e.pointerId !== geste.id) return;
  const g = geste; geste = null;
  if (!auRelache() || lanceur.actif || pouceEtat() !== 'dispo' || Math.hypot(e.clientX - g.cx, e.clientY - g.cy) < SEUIL_PX) return;
  // les deux points avec la caméra du moment (elle peut avoir bougé pendant le trait : seul le dessin à l'écran compte)
  const a = versBureau({ clientX: g.cx, clientY: g.cy }); if (!a) return; const ax = a.x, az = a.z, b = versBureau(e);
  if (b && utiliserPouce(b.x - ax, b.z - az)) window.__tuto?.('pouce');
});
addEventListener('pointercancel', e => { if (geste && e.pointerId === geste.id) geste = null; });
for (const [o, n] of [[document, 'visibilitychange'], [window, 'blur']]) o.addEventListener(n, () => { if (avecFond()) geste = null; }); // 31/12 : parti ailleurs en plein trait

// Appelé à chaque image (main.js) : repère 👆 et aide
export function majCoupDePouce(enPartie) {
  const etat = enPartie ? pouceEtat() : null;
  const voir = !!etat;
  if (repere.classList.contains('cache') === voir) repere.classList.toggle('cache', !voir);
  if (voir) {
    const u = etat === 'utilise';
    const { total, reste } = poucesRestants(), texte = u ? '👆 Coup de pouce utilisé' : total > 1 ? `👆 Coup de pouce ×${reste}` : '👆 Coup de pouce'; // 30/12 : ×2 puis ×1 avec la Couronne à deux réacteurs
    if (repere.classList.contains('pret') === u) { repere.classList.toggle('utilise', u); repere.classList.toggle('pret', !u); }
    if (texteRepere !== texte) repere.textContent = texteRepere = texte;
    if (!u && !aide) montrerAide();
  }
  if (aide && (performance.now() > aideFin || etat !== 'dispo')) { aide.remove(); aide = null; aideFin = Infinity; }
}
