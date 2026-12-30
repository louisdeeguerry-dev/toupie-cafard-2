// 30/12 (Louis : « que ça utilise ma carte graphique ») : si le navigateur dessine sans carte graphique (rendu logiciel, très lent),
// le jeu le dit UNE fois, avec la marche à suivre. Rien ne s'affiche sur un appareil normal. Coupé : globalThis.__SANS_AVIS_CARTE = true
import { langue } from './i18n.js';

const CLE = 'tc2-avis-carte';
const LOGICIEL = /swiftshader|llvmpipe|softpipe|software|basic render/i;
export function nomCarte(gl) {
  try { const x = gl.getExtension('WEBGL_debug_renderer_info'); return String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || ''); } catch { return ''; }
}
export function avertirSansCarte(gl) {
  if (globalThis.__SANS_AVIS_CARTE || !LOGICIEL.test(nomCarte(gl))) return false;
  try { if (localStorage.getItem(CLE)) return false; localStorage.setItem(CLE, '1'); } catch { /* stockage bloqué : l'avis revient à la prochaine visite */ }
  const fr = langue === 'fr', ua = navigator.userAgent, nav = /Edg\//.test(ua) ? 'edge' : /Firefox\//.test(ua) ? 'firefox' : /Chrome\//.test(ua) ? 'chrome' : 'autre';
  const T = fr ? {
    titre: 'Ton navigateur n’utilise pas ta carte graphique : le jeu va saccader.',
    chrome: 'Dans Chrome : Paramètres → Système → active « Utiliser l’accélération graphique si disponible » → Relancer.',
    edge: 'Dans Edge : Paramètres → Système et performances → active « Utiliser l’accélération graphique si disponible » → Redémarrer.',
    firefox: 'Dans Firefox : Paramètres → Général → Performances → coche « Utiliser l’accélération graphique si disponible », puis relance Firefox.',
    autre: 'Dans les réglages du navigateur, active l’accélération graphique (ou matérielle), puis relance-le.', ok: 'Compris',
  } : {
    titre: 'Your browser is not using your graphics card: the game will stutter.',
    chrome: 'In Chrome: Settings → System → turn on “Use graphics acceleration when available” → Relaunch.',
    edge: 'In Edge: Settings → System and performance → turn on “Use graphics acceleration when available” → Restart.',
    firefox: 'In Firefox: Settings → General → Performance → tick “Use hardware acceleration when available”, then restart Firefox.',
    autre: 'In your browser settings, turn on graphics (or hardware) acceleration, then restart it.', ok: 'Got it',
  };
  const d = document.createElement('div'); d.id = 'avisCarte'; d.setAttribute('role', 'alert');
  d.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:9999;box-sizing:border-box;width:min(560px,calc(100vw - 24px));padding:14px 16px;border-radius:14px;background:#2a1c12;color:#fff3dc;border:2px solid #ffb648;box-shadow:0 8px 30px #000a;font-size:15px;line-height:1.4;text-align:left';
  const b = document.createElement('b'), p = document.createElement('div'), ok = document.createElement('button');
  b.textContent = '🐢 ' + T.titre; p.textContent = T[nav]; p.style.margin = '6px 0 10px';
  ok.textContent = T.ok; ok.style.cssText = 'min-height:40px;padding:0 18px;border:0;border-radius:10px;background:#ffb648;color:#2a1c12;font:inherit;font-weight:700;cursor:pointer'; ok.onclick = () => d.remove();
  d.append(b, p, ok); document.body.append(d); return true;
}
