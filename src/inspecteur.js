// Écran d'inspection d'une pièce (collection et atelier) : la pièce grandit au centre de l'écran, le fond devient flou.
// On la fait pivoter (glisser) et on zoome (molette / pincement). Un panneau montre ses effets, niveau par niveau.
// Clic sur le fond ou « ← » : la pièce rapetisse et on revient où on était.
import * as THREE from 'three';
import { PIECE, RARETES, SLOTS, NIVEAU_PIECE_MAX, nivMaxPiece, niveauxPiece, estDepart, valeurStat } from './data/pieces.js';
import { STAT, effet, effetVisible, calculer, bornerPhysique, concretAvantApres, pouvoirCafards, POUVOIR_CAFARDS, nb } from './stats.js';
import { POINTS_ACHAT } from './data/boutique.js';
import { CAFARDS } from './config.js';
import { creerPieceToupie } from './topMesh.js';
import { creerPieceLanceur } from './lanceurMesh.js';
import { son } from './audio.js';

import { $, esc } from './outils.js';
const voile = $('inspecteur'), toile = $('inspecteurToile');

// 5/12 : contexte 3D créé seulement à la première ouverture de l'inspecteur (avant : dès le chargement, un contexte de plus en mémoire)
let _rendu = null;
const rendu = () => {
  if (_rendu) return _rendu;
  _rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: !matchMedia('(pointer: coarse)').matches, alpha: true, powerPreference: 'high-performance' });
  _rendu.setPixelRatio(Math.min(matchMedia('(pointer: coarse)').matches ? 1.5 : 2, window.devicePixelRatio || 1));
  _rendu.outputColorSpace = THREE.SRGBColorSpace;
  _rendu.toneMapping = THREE.ACESFilmicToneMapping;
  return _rendu;
};
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 20);
scene.add(new THREE.HemisphereLight(0xffffff, 0x403020, 1.3));
const cle = new THREE.DirectionalLight(0xfff0d8, 2.4); cle.position.set(1, 2, 2); scene.add(cle);
const contre = new THREE.DirectionalLight(0x8fc4ff, 1.6); contre.position.set(-2, 1, -2); scene.add(contre);
const pivot = new THREE.Group();
scene.add(pivot);

const st = { ouvert: false, t: 0, fermeture: 0, rotX: 0.35, rotY: 0, vitY: 0.6, zoom: 1, glisse: null, piece: null, niv: 1, ctx: null };

function taille() {
  const w = toile.clientWidth, h = toile.clientHeight;
  rendu().setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}

// ctx : { save, onEquiper(id, niv) } — onEquiper seulement dans l'atelier
// Le modèle 3D suit l'onglet de niveau : au niveau 3, la couronne de lames a 4 lames, etc.
function modelePiece() {
  const p = st.piece;
  pivot.clear();
  const m = p.slot === 'engrenage' || p.slot === 'ressort' ? creerPieceLanceur(p.id) : creerPieceToupie(p.id, st.niv);
  // On centre et on met à l'échelle pour que toutes les pièces aient la même taille à l'écran
  const boite = new THREE.Box3().setFromObject(m), c = boite.getCenter(new THREE.Vector3()), dim = boite.getSize(new THREE.Vector3());
  m.position.sub(c);
  const g = new THREE.Group(); g.add(m); g.scale.setScalar(1 / Math.max(dim.x, dim.y, dim.z, 0.001));
  pivot.add(g);
}
export function inspecter(id, ctx) {
  const p = PIECE[id];
  if (!p) return; // id inconnu (sauvegarde / données anciennes) : on n'ouvre rien plutôt que de planter
  st.piece = p; st.ctx = ctx;
  st.niv = Math.max(1, Math.min(nivMaxPiece(PIECE[id]), ctx.save.collection?.[id] || 1)); // 8/12 (Louis) : d'office au niveau max possédé
  modelePiece();
  Object.assign(st, { ouvert: true, t: 0, fermeture: 0, rotX: 0.35, rotY: 0, vitY: 0.6, zoom: 1 });
  voile.classList.remove('cache', 'ferme');
  taille();
  panneau();
  son('choix', { volume: 0.5 }); son('toc', { volume: 0.4, hauteur: 1.5 });
  if (!boucleActive) { boucleActive = true; requestAnimationFrame(boucle); }
}

function panneau() {
  const p = st.piece, r = RARETES[p.rarete], sl = SLOTS.find(s => s.id === p.slot);
  const n = st.ctx.save.collection[p.id] || 0, max = Math.min(nivMaxPiece(p), n);
  const onglets = Array.from({ length: nivMaxPiece(p) }, (_, i) => i + 1).map(k =>
    `<button class="niv-onglet ${k === st.niv ? 'on' : ''} ${k > max ? 'verrou' : ''}" data-niv="${k}">${k > max ? '🔒 ' : ''}Niv ${k}</button>`).join('');
  const AV = globalThis.__FICHE_PIECE_AVANT, txt = (s, v) => AV ? effet(s, v) : effetVisible(s, v);
  const effets = Object.entries(niveauxPiece(p, st.niv)).filter(([s, v]) => txt(s, v) != null).map(([s, v]) =>
    `<div class="effet-ligne ${v > 0 ? 'plus' : 'moins'}"><span>${STAT[s]?.icone || ''} ${STAT[s]?.nom || s}</span><b>${esc(txt(s, v))}</b></div>`).join('')
    || '<div class="petit">Aucun effet : une pièce neutre.</div>';
  const plus = AV || estDepart(p.id) ? '' : fichePlus(p, st.niv);
  const peut = st.ctx.onEquiper && st.niv <= max;
  $('inspecteurPanneau').innerHTML = `
    ${estDepart(p.id) ? '<div class="petit">Pièce de départ : elle n\'a pas de niveaux.</div>' : `<div class="niv-onglets">${onglets}</div>`}
    <div class="rar" style="color:${r.couleur}">${r.nom} · ${sl.icone} ${sl.nom}</div>
    <h2>${esc(p.nom)}</h2><div class="petit">${esc(p.desc)}</div>
    <div class="effets">${effets}</div>${plus}
    <div class="petit">${n ? `Tu en as ${n} exemplaire${n > 1 ? 's' : ''}${st.niv > max ? ` — il en faut ${st.niv} pour le niveau ${st.niv}` : ''}.` : 'Pas encore trouvée : ouvre des boîtes mystère !'}</div>
    ${st.ctx.onEquiper ? `<button class="btn" id="inspecteurEquiper" ${peut ? '' : 'disabled'}>Équiper (niveau ${st.niv})</button>` : ''}`;
  const eq = $('inspecteurEquiper');
  if (eq) eq.onclick = () => { st.ctx.onEquiper(p.id, st.niv); fermer(); };
}

// 21/12 (Louis : « bien mettre les informations dans le jeu ») : sous les effets, la valeur de la pièce en achats de boutique, ce qu'elle
// change en jeu (toupie de base + cette pièce), l'effet de ses pouvoirs sur les cafards et l'aperçu des niveaux suivant et max.
// Valeur = points de bonus de la pièce ÷ POINTS_ACHAT (un achat de boutique) : BUDGET_POINTS × multiplicateur du niveau. Ancien : __FICHE_PIECE_AVANT
// 27/12 : en VALEUR (points × prix propre de la stat, valeurStat) : 1 point de Second souffle vaut 3 achats normaux d'un point. Ancien : __PIECES_SANS_PRIX_27_12
export const achatsPiece = (p, k) => Object.entries(niveauxPiece(p, k)).reduce((g, [s, v]) => s !== 'multi' && s !== 'pouces' && v > 0 ? g + valeurStat(s, v) : g, 0) / POINTS_ACHAT;
const achats = x => `${nb(x, 1)} achat${x >= 2 ? 's' : ''}`;
function fichePlus(p, k) { // chaque morceau de texte dans son propre élément (traduction i18n morceau par morceau ; icônes à part)
  const max = nivMaxPiece(p), niv = niveauxPiece(p, k), base = calculer({}), avec = bornerPhysique(calculer(niv));
  const bout = (t, ic = '') => `<span class="fx">${ic ? `<i>${ic}</i> ` : ''}<span>${esc(t)}</span></span>`, liste = l => l.join(' <i>·</i> ');
  const valeur = liste([...new Set([k, Math.min(max, k + 1), max])].map(n => bout(`${achats(achatsPiece(p, n))} de boutique (niv ${n})`)));
  const enJeu = [...new Set(Object.keys(niv).filter(s => !POUVOIR_CAFARDS[s]).map(s => concretAvantApres(s, base, avec)).filter(Boolean))].map(t => bout(t));
  const pouvoirs = Object.keys(niv).map(s => (t => t && bout(t, STAT[s]?.icone))(pouvoirCafards(s, avec))).filter(Boolean);
  const apercu = n => liste(Object.entries(niveauxPiece(p, n)).map(([s, v]) => (t => t && bout(t, STAT[s]?.icone))(effetVisible(s, v))).filter(Boolean));
  const niveaux = [...new Set([k + 1, max])].filter(n => n > k && n <= max);
  const ligne = (ic, titre, corps) => `<div class="fiche-ligne"><i>${ic}</i> <b>${titre}</b> ${corps}</div>`;
  return `<div class="fiche-plus petit">
    ${ligne('💰', 'Valeur :', valeur)}
    ${enJeu.length ? ligne('🎮', 'En jeu (toupie de base) :', liste(enJeu)) : ''}
    ${pouvoirs.length ? ligne('🧌', 'Contre les gobelins :', `${liste(pouvoirs)}<br><span>${esc(`(un gobelin de la 1re manche a ${nb(CAFARDS.vieCafard(1, 1), 1)} PV)`)}</span>`) : ''}
    ${niveaux.map(n => ligne('📈', `Niveau ${n} :`, apercu(n) || '—')).join('')}
  </div>`;
}

$('inspecteurPanneau').addEventListener('click', e => {
  const b = e.target.closest('[data-niv]');
  if (!b) return;
  st.niv = +b.dataset.niv; son('toc', { volume: 0.4, hauteur: 1.2 + st.niv * 0.1 }); modelePiece(); panneau();
  st.t = Math.min(st.t, 0.25); // petit rebond de la pièce quand on change de niveau
});

export function fermer() {
  if (!st.ouvert || st.fermeture) return;
  st.fermeture = 0.001;
  voile.classList.add('ferme');
  son('toc', { volume: 0.35, hauteur: 0.8 });
}
$('inspecteurRetour').addEventListener('click', fermer);
voile.addEventListener('click', e => { if (e.target === voile) fermer(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') fermer(); });

// Pivoter en glissant, zoomer à la molette ou en pinçant
const doigts = new Map();
toile.addEventListener('pointerdown', e => { doigts.set(e.pointerId, { x: e.clientX, y: e.clientY }); toile.setPointerCapture(e.pointerId); st.vitY = 0; });
toile.addEventListener('pointermove', e => {
  const a = doigts.get(e.pointerId);
  if (!a) return;
  if (doigts.size === 2) {
    const [p1, p2] = [...doigts.values()], d0 = Math.hypot(p1.x - p2.x, p1.y - p2.y);
    a.x = e.clientX; a.y = e.clientY;
    const [q1, q2] = [...doigts.values()], d1 = Math.hypot(q1.x - q2.x, q1.y - q2.y);
    st.zoom = Math.max(0.5, Math.min(2.5, st.zoom * (d1 / Math.max(1, d0))));
    return;
  }
  st.rotY += (e.clientX - a.x) * 0.01; st.rotX = Math.max(-1.2, Math.min(1.2, st.rotX + (e.clientY - a.y) * 0.01));
  a.x = e.clientX; a.y = e.clientY;
});
const lacher = e => { doigts.delete(e.pointerId); if (!doigts.size) st.vitY = 0.6; };
toile.addEventListener('pointerup', lacher);
toile.addEventListener('pointercancel', lacher);
toile.addEventListener('wheel', e => { e.preventDefault(); st.zoom = Math.max(0.5, Math.min(2.5, st.zoom * Math.exp(-e.deltaY * 0.0015))); }, { passive: false });

const sortie = x => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2); // easeOutBack
let avant = 0;
let boucleActive = false; // une seule boucle d'animation, même si on ouvre une pièce pendant qu'une autre est déjà ouverte
function boucle(t) {
  if (!st.ouvert) { boucleActive = false; return; }
  const dt = Math.min(0.05, avant ? (t - avant) / 1000 : 0.016); avant = t;
  st.t += dt;
  let echelle = sortie(Math.min(1, st.t / 0.45));
  if (st.fermeture) {
    st.fermeture += dt;
    echelle = Math.max(0, 1 - st.fermeture / 0.3);
    if (st.fermeture > 0.3) { st.ouvert = false; boucleActive = false; avant = 0; voile.classList.add('cache'); voile.classList.remove('ferme'); return; }
  }
  st.rotY += st.vitY * dt;
  pivot.rotation.set(st.rotX, st.rotY, 0);
  pivot.scale.setScalar(Math.max(0.01, echelle));
  camera.position.set(0, 0, 2.6 / st.zoom);
  camera.lookAt(0, 0, 0);
  rendu().render(scene, camera);
  requestAnimationFrame(boucle);
}
window.addEventListener('resize', () => st.ouvert && taille());
