// Mode sûr 3D (5/12, Louis : écran noir sur un Google Pixel 10 Pro, puce graphique Imagination PowerVR).
// Ces pilotes plantent sur certains effets (le contexte 3D est perdu, puis Chrome bloque la 3D sur la page).
// Le mode sûr retire les effets les plus lourds pour la carte graphique : ombres, halo (bloom), reflets d'environnement
// calculés (PMREM / HDRI), vernis et irisations des matériaux, anticrénelage. Le jeu reste identique.
// Il s'active : sur une puce PowerVR / Imagination, après une perte du contexte 3D (retenu pour la fois suivante), ou avec ?sur dans l'adresse.
// ?complet dans l'adresse le désactive (pour tester).
const CLE = 'tc2-mode-sur';
function nomPuce() {
  try {
    const c = document.createElement('canvas'), gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return '';
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const nom = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext(); // on rend tout de suite ce contexte de test
    return nom;
  } catch { return ''; }
}
export const PUCE = nomPuce();
const url = new URLSearchParams(location.search);
let retenu = false;
try { retenu = localStorage.getItem(CLE) === '1'; } catch { /* stockage bloqué */ }
export const MODE_SUR = !url.has('complet') && (url.has('sur') || retenu || /powervr|imagination/i.test(PUCE));
export function retenirModeSur() { try { localStorage.setItem(CLE, '1'); } catch { /* stockage bloqué */ } }
window.__compat = { PUCE, MODE_SUR };
// Mode sûr : retire vernis, irisation, transmission et velours d'un matériau (les shaders les plus lourds)
export function sansVernis(m) { if (MODE_SUR && m) { m.clearcoat = 0; m.iridescence = 0; m.transmission = 0; m.sheen = 0; } return m; }
