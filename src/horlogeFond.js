// 31/12 (Louis : « faire en sorte que les alt tab ou changement d'application ne fasse plus bugger le jeu ») : fenêtre cachée pendant une partie EN LIGNE,
// la partie continue. Cachée, la page n'a plus d'images et ses minuteurs tombent à 1 par seconde (puis 1 par minute) ; un Web Worker, lui, garde son rythme :
// c'est lui qui bat la mesure, sans rien dessiner. Seul contre les bots, rien ne change : la partie attend. Page gelée (téléphone) : lui aussi s'arrête.
// Ancien fonctionnement : globalThis.__SANS_FOND_31_12 = true
const abonnes = new Set(), CADENCE = 33, VEILLE = 250;
let fil = null, rythme = 0, enLigne = () => false;
export const avecFond = () => !globalThis.__SANS_FOND_31_12;
export const partieEnLigne = () => avecFond() && enLigne();
export const surFond = f => { abonnes.add(f); return () => abonnes.delete(f); }; // f(maintenant) à chaque battement, page cachée et partie en ligne seulement
export const prochaineImage = () => new Promise(ok => { requestAnimationFrame(ok); if (document.hidden && avecFond()) setTimeout(ok, 50); });
function regler(ms) { if (ms === rythme) return; rythme = ms; fil?.postMessage(ms); }
function battre() {
  if (!document.hidden) return regler(0);
  const oui = partieEnLigne(); regler(oui ? CADENCE : VEILLE); if (!oui) return;
  const t = performance.now(); for (const f of [...abonnes]) try { f(t); } catch (e) { console.error(e); }
}
export function initFond(estEnLigne) {
  enLigne = estEnLigne;
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden || !avecFond()) return regler(0);
    if (!fil) try {
      const u = URL.createObjectURL(new Blob(['let t=0;onmessage=e=>{clearInterval(t);t=e.data?setInterval(()=>postMessage(0),e.data):0}'], { type: 'text/javascript' }));
      fil = new Worker(u); fil.onmessage = battre; URL.revokeObjectURL(u);
    } catch { let t = 0; fil = { postMessage: ms => { clearInterval(t); t = ms ? setInterval(battre, ms) : 0; } }; } // sans Worker : une fois par seconde, la partie avance quand même
    regler(partieEnLigne() ? CADENCE : VEILLE);
  });
}
