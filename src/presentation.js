// Présentation avant un duel (3/12, Louis) : écran coupé en deux, style « affiche de combat » :
// à gauche ta toupie et ton lanceur (côté feu), à droite ceux de l'adversaire (côté acier), pseudos et « VS » au centre.
// v2 (3/12) : le lanceur est posé À CÔTÉ de la toupie (plus de manège) ; rien ne tourne tout seul, on fait pivoter
// chaque objet sur lui-même à la souris ou au doigt (glisser horizontal = tourner, vertical = incliner).
// Chacun appuie sur « PRÊT » ; le combat part quand les deux sont prêts, ou au bout de 6 s au maximum.
// Animations : moitiés qui entrent, toupies qui tombent et rebondissent, « VS » qui claque (secousse + éclair),
// braises côté feu, étincelles côté acier, « COMBAT ! » au départ.
import * as THREE from 'three';
import { creerToupie, libererToupie, DUEL_PRECHARGE_AVANT } from './topMesh.js';
import { creerLanceur } from './lanceurMesh.js';
import { fusionnerRigide } from './regroupement.js';
import { pieceMobile } from './physics.js';

import { esc } from './outils.js';
import { surFond, prochaineImage } from './horlogeFond.js';
export const DUREE_MAX_PRET = 6000;
// 7/12 (Louis : « rajouter du délai au lancement entre deux joueurs, pour que ce soit plus fluide sur certains téléphones ») :
// contre un humain, compte à rebours 3-2-1 avant « COMBAT ! » ; pendant ce temps les toupies du duel, déjà créées sous le
// plateau (prechargerDuel, match.js), sont envoyées à la carte graphique. Contre un bot : départ direct comme avant.
export const COMPTE_A_REBOURS_HUMAIN = 3; // secondes (0 = pas de compte à rebours)

// 30/12 (écran VS à ~25 images/s au format téléphone) : pièces fixes réunies comme en partie, et le jeu caché derrière l'affiche n'est plus dessiné
// qu'une image sur six (main.js). Ancien fonctionnement : globalThis.__VS_LOURD_AVANT = true
const VS_LOURD = !!globalThis.__VS_LOURD_AVANT;
let couvre = false, sautes = 0;
export const jeuCacheParVS = () => couvre && ++sautes % 6 !== 0; // une image sur six reste dessinée : les toupies du duel s'envoient à la carte graphique pendant ce temps

function scene(j, chaud) {
  const sc = new THREE.Scene();
  sc.add(new THREE.HemisphereLight(0xffffff, 0x334455, 2.1));
  const d = new THREE.DirectionalLight(0xffffff, 2.4); d.position.set(1, 2, 1.5); sc.add(d);
  const accent = new THREE.PointLight(chaud ? 0xff7a2a : 0x9fd0ff, 0, 0.6); accent.position.set(0, 0.08, 0.08); sc.add(accent);
  const t = creerToupie(j.equipe, j.nivPieces || {}, j.skins || []);
  if (!VS_LOURD) fusionnerRigide(t.rotor, pieceMobile);
  const tg = new THREE.Group(); tg.position.set(-0.03, 0.012, 0); tg.add(t.racine); sc.add(tg);
  let lg = null;
  try { const l = creerLanceur(j.equipe); if (!VS_LOURD) fusionnerRigide(l.racine); l.racine.scale.setScalar(0.45); lg = new THREE.Group(); lg.position.set(0.062, 0, -0.005); l.racine.rotation.y = -0.5; lg.add(l.racine); sc.add(lg); } catch { /* lanceur facultatif */ }
  return { sc, t, tg, lg, accent, yaw: 0, tilt: 0, vy: 0 };
}

// moi, adv : { nom, equipe, nivPieces, skins, bot } ; fin() : lance le duel ; reseau : { envoyerPret(), surPretAdv(cb) } (duel humain)
// 5/12 (écran noir sur un Pixel : mémoire graphique épuisée) : UN SEUL contexte 3D pour l'écran VS, créé au premier duel puis
// réutilisé (avant : un nouveau contexte à chaque duel), plus léger sur téléphone (pas d'anticrénelage, résolution 1,5 au plus).
const TACTILE_VS = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
let renduVS = null;
function renduPartage() {
  if (!renduVS || renduVS.getContext().isContextLost()) {
    renduVS = new THREE.WebGLRenderer({ antialias: !TACTILE_VS, alpha: true, powerPreference: 'high-performance' }); renduVS.setScissorTest(true);
    if (!DUEL_PRECHARGE_AVANT) renduVS.debug.checkShaderErrors = false; // 27/12 : comme le rendu du jeu (scene.js) : la vérification synchrone figeait l'ouverture du VS
    preparees.clear();
  }
  renduVS.setPixelRatio(Math.min(TACTILE_VS ? 1.5 : 2, devicePixelRatio));
  return renduVS;
}
// 27/12 (Louis : duels plus fluides) : les deux affiches sont construites et leurs shaders compilés EN ARRIÈRE-PLAN
// (compileAsync, un joueur à la fois) dès que l'adversaire est connu (boutique d'avant le duel) ; avant, tout se compilait
// d'un coup à l'ouverture du VS (image figée ~1 s sur PC, ~1,6 s en téléphone simulé).
const preparees = new Map(); // clé du joueur → affiche prête
const cleVS = (j, chaud) => JSON.stringify([chaud, j.equipe, j.nivPieces || {}, j.skins || []]);
const camCompile = new THREE.PerspectiveCamera(32, 1, 0.01, 5);
function compiler(s) { s.pret = false; s.compil = renduPartage().compileAsync(s.sc, camCompile).then(() => { s.pret = true; }, () => { s.pret = true; }); return s; }
let fileVS = Promise.resolve();
export function prechargerPresentation(paires) {
  if (DUEL_PRECHARGE_AVANT) return;
  for (const [j, chaud] of paires) {
    if (!j?.equipe) continue;
    const k = cleVS(j, chaud);
    if (preparees.has(k)) continue;
    preparees.set(k, null); // réservé : construit à son tour
    fileVS = fileVS.then(prochaineImage).then(() => {
      if (preparees.get(k) !== null) return;
      const s = compiler(scene(j, chaud)); preparees.set(k, s); return s.compil;
    });
  }
}
function liberer(s) { if (s) libererToupie(s.t); } // comme à la fermeture du VS
function prendre(j, chaud) {
  if (DUEL_PRECHARGE_AVANT) return Object.assign(scene(j, chaud), { pret: true });
  const k = cleVS(j, chaud), s = preparees.get(k);
  preparees.delete(k);
  return s || compiler(scene(j, chaud)); // pas préparée à temps : compilée en arrière-plan, dessinée dès qu'elle est prête
}
export function presenterDuel(moi, adv, fin, reseau = null, { dureeMax = DUREE_MAX_PRET } = {}) {
  window.__fil?.('écran VS');
  const el = document.createElement('div'); el.id = 'vsEcran';
  const braises = (n, cls) => Array.from({ length: n }, () => `<i class="${cls}" style="left:${Math.random() * 100}%;animation-delay:${(Math.random() * 2.4).toFixed(2)}s;animation-duration:${(1.6 + Math.random() * 1.6).toFixed(2)}s"></i>`).join('');
  el.innerHTML = `<div class="vs-moitie vs-gauche">${braises(16, 'vs-braise')}<div class="vs-nom">${esc(moi.nom)}</div><div class="vs-etat" id="vsEtatMoi">⏳</div></div>
    <div class="vs-moitie vs-droite">${braises(14, 'vs-etincelle')}<div class="vs-nom">${esc(adv.nom)}${adv.bot && globalThis.__BOTS_VISIBLES ? ' 🤖' : ''}</div><div class="vs-etat" id="vsEtatLui">⏳</div></div>
    <div class="vs-eclair"></div><div class="vs-centre">VS</div><div class="vs-flash"></div><div class="vs-go">COMBAT !</div>
    <button class="btn vs-pret" style="--t:${dureeMax}ms">PRÊT !</button>`;
  document.body.appendChild(el);
  const rendu = renduPartage();
  el.prepend(rendu.domElement);
  const cam = new THREE.PerspectiveCamera(32, 1, 0.01, 5);
  const S = [prendre(moi, true), prendre(adv, false)];
  const taille = () => rendu.setSize(innerWidth, innerHeight);
  taille(); addEventListener('resize', taille);
  const portrait = () => innerHeight > innerWidth;
  // Faire pivoter : chaque objet tourne sur SON axe (le lanceur reste à côté de la toupie)
  let tire = null;
  const cote = e => (portrait() ? (e.clientY < innerHeight / 2 ? 0 : 1) : (e.clientX < innerWidth / 2 ? 0 : 1));
  el.addEventListener('pointerdown', e => { if (e.target.closest('.vs-pret')) return; tire = { i: cote(e), x: e.clientX, y: e.clientY }; });
  const bouge = e => { if (!tire) return; const s = S[tire.i]; s.vy = (e.clientX - tire.x) * 0.012; s.yaw += s.vy; s.tilt = Math.max(-0.7, Math.min(0.7, s.tilt + (e.clientY - tire.y) * 0.008)); tire.x = e.clientX; tire.y = e.clientY; };
  el.addEventListener('pointermove', bouge);
  const lacher = () => { tire = null; }; addEventListener('pointerup', lacher);
  // Prêts
  const t0 = performance.now(); let fini = false, pretMoi = false, pretLui = false, depart = 0;
  const marquer = (id, ok) => { const e = el.querySelector(id); e.textContent = ok ? '✅ PRÊT' : '⏳'; e.classList.toggle('ok', ok); };
  const verifier = () => { if (pretMoi && pretLui && !depart) partir(); };
  const btn = el.querySelector('.vs-pret');
  btn.onclick = () => { if (pretMoi) return; pretMoi = true; btn.classList.add('fait'); btn.textContent = pretLui ? 'PRÊT !' : 'En attente…'; marquer('#vsEtatMoi', true); reseau?.envoyerPret(); verifier(); };
  const advPret = () => { if (pretLui || fini) return; pretLui = true; marquer('#vsEtatLui', true); verifier(); };
  if (adv.bot || !reseau) setTimeout(advPret, 1300 + Math.random() * 2500); // un bot se décide vite
  else reseau.surPretAdv(advPret);
  function partir() {
    depart = performance.now();
    const n = reseau && !adv.bot ? COMPTE_A_REBOURS_HUMAIN : 0, go = el.querySelector('.vs-go');
    if (!n) { el.classList.add('vs-depart'); setTimeout(fermer, 650); return; }
    for (let i = 0; i < n; i++) setTimeout(() => { if (fini) return; go.textContent = String(n - i); go.classList.remove('vs-compte'); void go.offsetWidth; go.classList.add('vs-compte'); }, i * 800);
    setTimeout(() => { if (fini) return; go.textContent = 'COMBAT !'; go.classList.remove('vs-compte'); el.classList.add('vs-depart'); setTimeout(fermer, 650); }, n * 800);
  }
  function fermer() {
    if (fini) return; fini = true; couvre = false; finFond(); el.classList.add('vs-sortie'); removeEventListener('pointerup', lacher);
    setTimeout(() => { for (const s of S) libererToupie(s.t); if (!DUEL_PRECHARGE_AVANT) { for (const s of preparees.values()) liberer(s); preparees.clear(); } rendu.renderLists.dispose(); rendu.domElement.remove(); el.remove(); removeEventListener('resize', taille); }, 350);
    fin();
  }
  const finFond = surFond(now => { if (!depart && !fini && now - t0 >= dureeMax) partir(); }); // 31/12 : fenêtre cachée, partie en ligne : le combat part à l'heure
  let dernier = t0;
  const boucle = now => {
    if (fini) return;
    const dt = Math.min(0.05, (now - dernier) / 1000); dernier = now;
    const age = (now - t0) / 1000; couvre = !VS_LOURD && age > 1; // moitiés arrivées, secousse finie : l'affiche cache tout
    if (!depart && now - t0 >= dureeMax) partir();
    const L = innerWidth, H = innerHeight, por = H > L;
    S.forEach((s, i) => {
      if (!tire || tire.i !== i) { s.vy *= 0.9; s.yaw += s.vy; } // élan du glissé, puis s'arrête : rien ne tourne tout seul
      // Entrée : la toupie tombe du ciel et rebondit (0,15 → 0,7 s), le lanceur glisse depuis le côté
      const k = Math.max(0, Math.min(1, (age - 0.15 - i * 0.12) / 0.55));
      const chute = k < 1 ? (1 - k) * (1 - k) * 0.09 - Math.sin(k * Math.PI) * 0.004 : 0;
      s.tg.position.y = 0.012 + chute; s.tg.rotation.set(s.tilt, s.yaw, 0);
      s.t.rotor.rotation.y += dt * 25; // la toupie tourne sur elle-même
      s.t.rotor.traverse(o => { if (o.userData.fixe) o.rotation.y = -s.t.rotor.rotation.y * 0.97; }); // couronne à roulement : anneau immobile
      if (s.lg) { const kl = Math.max(0, Math.min(1, (age - 0.45 - i * 0.12) / 0.4)); s.lg.position.x = 0.062 + (1 - kl) ** 3 * 0.12; s.lg.rotation.set(s.tilt * 0.6, s.yaw, 0); }
      // Lueur : flash au claquement du VS (0,55 s) puis pulsation douce
      s.accent.intensity = age < 0.55 ? 0 : 1.2 * Math.exp(-(age - 0.55) * 3) + 0.25 + 0.15 * Math.sin(age * 4);
      const [x, y, w, h] = por ? [0, i ? 0 : H / 2, L, H / 2] : [i * L / 2, 0, L / 2, H];
      cam.aspect = w / h; const recul = w / h < 1 ? 0.45 : 0.32; cam.position.set(0.016, recul * 0.42, recul); cam.lookAt(0.016, 0.014, 0); cam.updateProjectionMatrix();
      rendu.setViewport(x, y, w, h); rendu.setScissor(x, y, w, h); if (s.pret) rendu.render(s.sc, cam);
    });
    requestAnimationFrame(boucle);
  };
  requestAnimationFrame(boucle);
}
