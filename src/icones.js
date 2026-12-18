// Icônes dessinées à la place des emojis (17/12 soir, Louis : « refaire tous les emojis du jeu, dessinés par toi, avec un style
// bien à eux »). Dessins : assets/icones/<code>.svg (outils/icones, retouchables dans Inkscape ; planche : outils/icones/planche.html).
// Partout dans l'interface, chaque emoji du texte est remplacé à l'affichage par son dessin (une <img> de la taille du texte) :
// le code du jeu continue d'écrire des emojis, rien d'autre ne change. Les bulles d'aide (title) et les listes déroulantes
// (option) ne peuvent pas afficher d'image : elles gardent l'emoji. Ancien affichage : globalThis.__EMOJIS_SYSTEME = true.
import { ICONES } from './data/icones.js';
// 17/12 soir (Louis : « beaucoup moins pixelisé, vraiment net et joli, un jeu professionnel ») : icônes Microsoft Fluent Emoji
// (licence MIT, SVG en dégradés), mêmes codes que nos dessins → assets/icones-fluent. Nos dessins : globalThis.__ICONES_MAISON = true.
export const DOSSIER_ICONES = globalThis.__ICONES_MAISON ? 'assets/icones' : 'assets/icones-fluent';

// 18/12 (Louis : « toutes les émoticônes du jeu, avec de la personnalité ») : icônes 3D néon maison (Blender, outils/blender/icones/icones_ui.py)
// pour ces emojis-là, partout dans le jeu. Anciennes (Fluent) : globalThis.__ICONES_UI_FLUENT = true.
export const ICONES_3D = new Set(globalThis.__ICONES_UI_FLUENT ? [] : ['1f3ae', '1f3c6', '25b6', '1f91d', '1f3af', '1f4cb', '2b50', '1f529', '1f4b0', '1f381']);
export const srcIcone = code => ICONES_3D.has(code) ? `assets/icones-maison/ui/128/${code}.png` : `${DOSSIER_ICONES}/${code}.svg`;

const MOTIF = /(\p{Extended_Pictographic})️?/gu;
const SAUTER = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'OPTION', 'SELECT', 'TITLE', 'CANVAS', 'NOSCRIPT']);
const aFaire = new Set();
let prevu = false;

function remplacer(t) {
  const parent = t.parentNode;
  if (!parent || SAUTER.has(parent.nodeName) || parent.closest?.('[data-emojis]')) return;
  const s = t.nodeValue;
  MOTIF.lastIndex = 0;
  if (!MOTIF.test(s)) return;
  MOTIF.lastIndex = 0;
  const frag = document.createDocumentFragment();
  let i = 0, m, change = false;
  while ((m = MOTIF.exec(s))) {
    const code = ICONES[m[1]];
    if (!code) continue;
    if (m.index > i) frag.appendChild(document.createTextNode(s.slice(i, m.index)));
    const img = document.createElement('img');
    img.className = ICONES_3D.has(code) ? 'ico ico-maison' : 'ico'; img.src = srcIcone(code); img.alt = m[1]; img.draggable = false;
    frag.appendChild(img);
    i = m.index + m[0].length; change = true;
  }
  if (!change) return;
  if (i < s.length) frag.appendChild(document.createTextNode(s.slice(i)));
  parent.replaceChild(frag, t);
}
function parcourir(n) {
  if (n.nodeType === 3) return remplacer(n);
  if (n.nodeType !== 1 || SAUTER.has(n.nodeName)) return;
  const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), liste = [];
  while (w.nextNode()) liste.push(w.currentNode);
  liste.forEach(remplacer);
}
function vider() { prevu = false; const l = [...aFaire]; aFaire.clear(); l.forEach(n => n.isConnected && parcourir(n)); }
function noter(n) { aFaire.add(n); if (!prevu) { prevu = true; requestAnimationFrame(vider); } }

export function initIcones() {
  if (globalThis.__EMOJIS_SYSTEME) return;
  parcourir(document.body);
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') noter(m.target); else m.addedNodes.forEach(noter); } })
    .observe(document.body, { childList: true, subtree: true, characterData: true });
}
