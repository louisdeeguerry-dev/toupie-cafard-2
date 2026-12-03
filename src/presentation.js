// Présentation avant un duel (3/12, Louis) : écran coupé en deux, style « affiche de combat » :
// à gauche ta toupie et ton lanceur (côté feu), à droite ceux de l'adversaire (côté acier), pseudos et « VS » au centre.
// ~3 s, chaque côté se fait pivoter au doigt ou à la souris ; un appui sur « Passer » ferme tout de suite.
import * as THREE from 'three';
import { creerToupie, libererToupie } from './topMesh.js';
import { creerLanceur } from './lanceurMesh.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function scene(j) {
  const sc = new THREE.Scene();
  sc.add(new THREE.HemisphereLight(0xffffff, 0x334455, 2.2));
  const d = new THREE.DirectionalLight(0xffffff, 2.4); d.position.set(1, 2, 1.5); sc.add(d);
  const g = new THREE.Group(); sc.add(g);
  const t = creerToupie(j.equipe, j.nivPieces || {}, j.skins || []);
  t.racine.position.set(0, 0.012, 0); g.add(t.racine);
  let l = null;
  try { l = creerLanceur(j.equipe); l.racine.scale.setScalar(0.45); l.racine.position.set(0.085, 0, -0.01); l.racine.rotation.y = -0.6; g.add(l.racine); } catch { /* lanceur facultatif */ }
  return { sc, g, t, l, angle: 0, glisse: 0 };
}

export function presenterDuel(moi, adv, fin, duree = 3200) {
  const el = document.createElement('div'); el.id = 'vsEcran';
  el.innerHTML = `<div class="vs-moitie vs-gauche"><div class="vs-nom">${esc(moi.nom)}</div></div>
    <div class="vs-moitie vs-droite"><div class="vs-nom">${esc(adv.nom)}${adv.bot ? ' 🤖' : ''}</div></div>
    <div class="vs-centre">VS</div><button class="btn second vs-passer">Passer ▶</button>`;
  document.body.appendChild(el);
  const rendu = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  rendu.setPixelRatio(Math.min(2, devicePixelRatio)); rendu.setScissorTest(true);
  el.prepend(rendu.domElement);
  const cam = new THREE.PerspectiveCamera(32, 1, 0.01, 5);
  const S = [scene(moi), scene(adv)];
  const taille = () => { rendu.setSize(innerWidth, innerHeight); };
  taille(); addEventListener('resize', taille);
  // Faire pivoter chaque côté au doigt / à la souris
  let tire = null;
  const cote = x => (x < innerWidth / 2 ? 0 : 1);
  el.addEventListener('pointerdown', e => { if (e.target.closest('.vs-passer')) return; tire = { i: cote(e.clientX), x: e.clientX }; });
  el.addEventListener('pointermove', e => { if (!tire) return; const d = e.clientX - tire.x; tire.x = e.clientX; S[tire.i].angle += d * 0.012; S[tire.i].glisse = d * 0.012; reste = Math.max(reste, 1200); });
  addEventListener('pointerup', () => { tire = null; });
  let reste = duree, dernier = performance.now(), fini = false;
  const fermer = () => {
    if (fini) return; fini = true; el.classList.add('vs-sortie');
    setTimeout(() => { for (const s of S) libererToupie(s.t); rendu.dispose(); el.remove(); removeEventListener('resize', taille); }, 350);
    fin();
  };
  el.querySelector('.vs-passer').onclick = fermer;
  const boucle = now => {
    if (fini) return;
    const dt = Math.min(0.05, (now - dernier) / 1000); dernier = now; reste -= dt * 1000;
    const L = innerWidth, H = innerHeight, portrait = H > L;
    S.forEach((s, i) => {
      if (!tire || tire.i !== i) { s.glisse *= 0.92; s.angle += dt * 0.6 + s.glisse; }
      s.g.rotation.y = s.angle * (i ? -1 : 1);
      s.t.rotor.rotation.y += dt * 25; // la toupie tourne sur elle-même
      // Portrait (téléphone) : moitiés en haut / en bas ; paysage : gauche / droite
      const [x, y, w, h] = portrait ? [0, i ? 0 : H / 2, L, H / 2] : [i * L / 2, 0, L / 2, H];
      cam.aspect = w / h; const recul = w / h < 1 ? 0.42 : 0.3; cam.position.set(0.03, recul * 0.45, recul); cam.lookAt(0.035, 0.012, 0); cam.updateProjectionMatrix(); // assez loin pour voir toupie + lanceur en entier
      rendu.setViewport(x, y, w, h); rendu.setScissor(x, y, w, h); rendu.render(s.sc, cam);
    });
    if (reste <= 0) fermer(); else requestAnimationFrame(boucle);
  };
  requestAnimationFrame(boucle);
}
