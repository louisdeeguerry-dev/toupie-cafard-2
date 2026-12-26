// Paramètres du joueur (image et son), gardés dans le navigateur
import { initInstaller } from './installer.js';
import { reglerGraphismes } from './scene.js';
import { reglageFx } from './fx.js';
import { reglerVolumes } from './audio.js';
import { DISCORD } from './config.js';

const CLE = 'tc2-parametres';
// Qualité « auto » (par défaut) : on part de « moyenne » sur téléphone, « haute » sur ordinateur, et on descend tout seul
// d'un cran si les images saccadent (moins de ~36 images/s pendant 3 s). Le cran atteint est retenu pour la fois suivante.
const CRANS = ['haute', 'moyenne', 'basse', 'minimale'];
const tactile = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
// 5/12 : téléphone avec peu de mémoire (navigator.deviceMemory ≤ 4 Go) : on démarre en « basse »
const petiteMemoire = tactile && (navigator.deviceMemory || 8) <= 4;
const DEFAUT = { qualite: 'auto', cranAuto: petiteMemoire ? 'basse' : tactile ? 'moyenne' : 'haute', ombres: true, halo: true, secousses: true, camera: 'auto', effets: 80, musique: 60 };
export const parametres = (() => { try { return { ...DEFAUT, ...JSON.parse(localStorage.getItem(CLE) || '{}') }; } catch { return { ...DEFAUT }; } })();

// Caméra en partie (gobelins et duels) : tant que le joueur n'a rien choisi, on suit la toupie, sauf si l'appareil demande moins d'animations
const moinsAnime = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
const suivre = () => (parametres.camera === 'auto' ? !moinsAnime?.matches : parametres.camera === 'suivre');
export const cameraSuit = () => !globalThis.__CAMERA_GOBELINS_AVANT && suivre();
export const cameraDuelSuit = () => !globalThis.__CAMERA_DUEL_AVANT && suivre();
// 26/12 (Louis : « un petit bouton […] pour faire une vue du dessus ou vue suivie. Qu'on puisse changer quand on veut ») : le bouton 🎥 de la partie
// change CE réglage (gardé, et la liste des Réglages suit) ; depuis « auto », il passe à l'inverse de la vue réellement affichée
export const vueSuivie = suivre;
export function basculerVue() {
  parametres.camera = suivre() ? 'dessus' : 'suivre'; appliquer();
  const l = document.getElementById('pCamera'); if (l) l.value = parametres.camera;
}

function reglagesEffectifs() {
  if (parametres.qualite !== 'auto') return parametres;
  const c = parametres.cranAuto;
  return { qualite: c === 'minimale' ? 'basse' : c, ombres: parametres.ombres && c !== 'minimale', halo: parametres.halo && (c === 'haute' || c === 'moyenne') };
}
function appliquer() {
  const eff = reglagesEffectifs();
  reglerGraphismes(eff);
  reglageFx.trainees = parametres.qualite === 'auto' && parametres.cranAuto === 'minimale' ? 0 : eff.qualite === 'basse' ? 0.5 : 1; // traînées allégées si l'appareil peine
  reglerVolumes(parametres.effets / 100, parametres.musique / 100);
  window.__tc2Secousses = parametres.secousses;
  try { localStorage.setItem(CLE, JSON.stringify(parametres)); } catch { /* stockage bloqué */ }
}

// Appelée à chaque image avec la durée réelle de l'image (ms)
const perf = { debut: performance.now(), total: 0, n: 0 };
export function surveillerPerf(ms) {
  if (parametres.qualite !== 'auto' || document.hidden || ms > 2000) return; // onglet caché ou retour d'arrière-plan : on ignore
  ms = Math.min(ms, 250);
  const maintenant = performance.now();
  if (maintenant - perf.debut < 4000) return; // laisser passer le chargement
  perf.total += ms; perf.n++;
  if (perf.total < 3000) return;
  const moy = perf.total / perf.n, i = CRANS.indexOf(parametres.cranAuto);
  perf.total = perf.n = 0;
  if (moy > 28 && i < CRANS.length - 1) {
    parametres.cranAuto = CRANS[i + 1]; appliquer();
    perf.debut = maintenant; // la nouvelle qualité a le temps de s'installer
    console.info('Qualité auto :', parametres.cranAuto, `(${Math.round(1000 / moy)} images/s)`);
  }
}
window.__tc2Perf = () => ({ ...parametres });

export function initParametres() {
  const $ = id => document.getElementById(id);
  for (const a of document.querySelectorAll('[data-discord]')) a.href = DISCORD; // 26/12 : accueil et réglages
  $('pQualite').value = parametres.qualite;
  $('pOmbres').checked = parametres.ombres; $('pHalo').checked = parametres.halo; $('pSecousses').checked = parametres.secousses;
  $('pEffets').value = parametres.effets; $('pMusique').value = parametres.musique;
  if (globalThis.__CAMERA_GOBELINS_AVANT && globalThis.__CAMERA_DUEL_AVANT) $('pCamera').closest('label').classList.add('cache');
  $('pCamera').value = suivre() ? 'suivre' : 'dessus';
  $('pCamera').onchange = e => { parametres.camera = e.target.value; appliquer(); };
  $('pQualite').onchange = e => { parametres.qualite = e.target.value; appliquer(); };
  for (const [id, cle] of [['pOmbres', 'ombres'], ['pHalo', 'halo'], ['pSecousses', 'secousses']]) $(id).onchange = e => { parametres[cle] = e.target.checked; appliquer(); };
  $('pEffets').oninput = e => { parametres.effets = +e.target.value; appliquer(); };
  $('pMusique').oninput = e => { parametres.musique = +e.target.value; appliquer(); };
  initInstaller(); // 24/12 : bouton plein écran (variantes webkit, état réel) et tutoriel « 📲 Installer le jeu » ; ancien : __INSTALLER_AVANT
  appliquer();
}
