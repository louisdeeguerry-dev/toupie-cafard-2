// SOCLE DES AUGMENTES (17/12 soir, Louis : « un socle sur le bureau qui tient nos augmentes, avec 3 branches ; au bout des
// branches, nos augmentes. Quand on clique sur le socle, une page s'ouvre : nos augmentes, leur descriptif, et ce qu'elles
// nous ont apporté dans la partie (ex. combien de dégâts bonus sur les cafards) »).
// Un petit arbre en laiton posé sur le bureau pendant la partie ; au bout de chaque branche, un médaillon de la couleur de la
// rareté avec l'icône de l'augmente (vide et gris tant qu'elle n'est pas choisie). Interrupteur : globalThis.__SANS_SOCLE.
import * as THREE from 'three';
import { DESSUS_TABLE, rendreCliquable } from './ambiance3d.js';
import { partie } from './match.js';
import { augmentesDe, etatAugmente, apportDe } from './augmentes.js';
import { TIER, NB_AUGMENTES } from './data/augmentes.js';
import { STAT, nb } from './stats.js';
import { ICONES } from './data/icones.js';
import { $ } from './outils.js';

const POSITION = [0.66, 0.2], POSITION_PORTRAIT = [-0.26, 0.68]; // x, z sur le bureau : à droite de l'arène ; écran en hauteur (téléphone) : sous l'arène, à gauche
let groupe = null, medaillons = [], signature = '';

const laiton = new THREE.MeshStandardMaterial({ color: 0xc9a14a, metalness: 0.85, roughness: 0.32 });
const vide = new THREE.MeshStandardMaterial({ color: 0x55504a, metalness: 0.3, roughness: 0.7 });

// Image de l'icône (dessin assets/icones si on l'a, sinon l'emoji dessiné dans un canvas)
function textureIcone(emoji) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const code = ICONES[emoji] || ICONES[emoji?.replace(/️/g, '')];
  if (code && !globalThis.__EMOJIS_SYSTEME) {
    const img = new Image(); img.onload = () => { x.drawImage(img, 8, 8, 112, 112); tex.needsUpdate = true; }; img.src = `${globalThis.__ICONES_MAISON ? 'assets/icones' : 'assets/icones-fluent'}/${code}.svg`;
  } else { x.font = '96px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(emoji || '?', 64, 70); tex.needsUpdate = true; }
  return tex;
}

function construire(scene) {
  groupe = new THREE.Group(); groupe.position.set(POSITION[0], DESSUS_TABLE, POSITION[1]); groupe.rotation.y = -0.5; groupe.scale.setScalar(1.7);
  const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.014, 32), laiton); pied.position.y = 0.007;
  const tige = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.11, 12), laiton); tige.position.y = 0.068;
  groupe.add(pied, tige);
  for (let i = 0; i < NB_AUGMENTES; i++) {
    const a = (i / NB_AUGMENTES) * Math.PI * 2 + Math.PI / 2, bout = new THREE.Vector3(Math.cos(a) * 0.055, 0.15, Math.sin(a) * 0.055);
    const dep = new THREE.Vector3(0, 0.115, 0), dir = bout.clone().sub(dep);
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, dir.length(), 8), laiton);
    br.position.copy(dep).addScaledVector(dir, 0.5); br.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    const m = new THREE.Group(); m.position.copy(bout);
    const disque = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.008, 32), vide); disque.rotation.x = Math.PI / 2;
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.021, 32), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })); face.position.z = 0.0045;
    const dos = face.clone(); dos.material = face.material; dos.rotation.y = Math.PI; dos.position.z = -0.0045;
    m.add(disque, face, dos); m.userData = { disque, face, base: bout.y + 0, phase: i * 2.1 };
    groupe.add(br, m); medaillons.push(m);
  }
  rendreCliquable(groupe, null, 'acier').userData.clic.surClic = ouvrirPage;
  scene.add(groupe);
}

function majMedaillons(l) {
  medaillons.forEach((m, i) => {
    const a = l[i], { disque, face } = m.userData;
    disque.material = a ? new THREE.MeshStandardMaterial({ color: new THREE.Color(TIER[a.tier].couleur), metalness: 0.6, roughness: 0.3, emissive: new THREE.Color(TIER[a.tier].couleur), emissiveIntensity: 0.25 }) : vide;
    face.material.map?.dispose(); face.material.map = a ? textureIcone(a.icone) : null; face.material.opacity = a ? 1 : 0; face.material.needsUpdate = true;
  });
}

export function majSocle(t = performance.now() / 1000, camera) {
  if (!groupe) return;
  groupe.visible = !globalThis.__SANS_SOCLE && !!partie.active && !partie.tuto;
  if (!groupe.visible) return;
  const [x, z] = camera && camera.aspect < 1 ? POSITION_PORTRAIT : POSITION; groupe.position.x = x; groupe.position.z = z;
  const l = augmentesDe(partie.moi || {}), sig = l.map(a => a.id).join();
  if (sig !== signature) { signature = sig; majMedaillons(l); }
  for (const m of medaillons) { m.position.y = m.userData.base + Math.sin(t * 1.6 + m.userData.phase) * 0.003; // flottent doucement et regardent la caméra
    if (camera) m.lookAt(camera.position); } // face à la caméra (vue de dessus comprise)
}

// ---------------------------------------------------------------- La page « Mes augmentes »
const lignesApport = ap => {
  const l = [];
  if (ap.degatsCafards) l.push(`⚔️ +${nb(ap.degatsCafards)} dégâts bonus sur les cafards`);
  if (ap.argent) l.push(`💰 +${nb(ap.argent)} 💰 gagnés`);
  if (ap.economise) l.push(`🏷️ ${nb(ap.economise)} 💰 économisés en boutique`);
  if (ap.pvBonus) l.push(`🎯 ${ap.pvBonus > 0 ? '+' : '−'}${nb(Math.abs(ap.pvBonus))} PV infligés en plus aux adversaires`);
  if (ap.pvGagnes) l.push(`❤️ +${nb(ap.pvGagnes)} PV gagnés`);
  if (ap.pvEvites) l.push(`🛡️ ${nb(ap.pvEvites)} PV de dégâts évités`);
  if (ap.pvPerdus) l.push(`💔 −${nb(ap.pvPerdus)} PV perdus en plus (contrepartie)`);
  for (const [s, v] of Object.entries(ap.points || {})) if (v) l.push(`📈 ${v > 0 ? '+' : '−'}${nb(Math.abs(v))} point${Math.abs(v) > 1 ? 's' : ''} de ${STAT[s]?.nom || s}`);
  return l;
};
function ouvrirPage() {
  let p = $('pageAugmentes');
  if (!p) { p = document.createElement('div'); p.id = 'pageAugmentes'; p.className = 'page-aug cache'; document.body.appendChild(p);
    p.addEventListener('click', e => { if (e.target === p || e.target.closest('[data-fermer]')) p.classList.add('cache'); }); }
  const l = augmentesDe(partie.moi || {});
  const cases = Array.from({ length: NB_AUGMENTES }, (_, i) => {
    const a = l[i];
    if (!a) return `<div class="aug-fiche vide"><div class="aug-tete"><span class="aug-ico">❔</span><b>Augmente ${i + 1}</b></div><div class="petit">Proposée avant le duel ${i + 1}.</div></div>`;
    const ap = lignesApport(apportDe(partie.moi, a.id)), etat = etatAugmente(partie.moi, a.id);
    return `<div class="aug-fiche" style="--tier:${TIER[a.tier].couleur}"><div class="aug-tete"><span class="aug-ico">${a.icone}</span><b>${a.nom}</b><small>${TIER[a.tier].icone} ${TIER[a.tier].nom}</small></div>
      <div class="aug-desc">${a.desc}</div>${etat ? `<div class="petit">État : ${etat}</div>` : ''}
      <div class="aug-apport"><b>Apporté dans cette partie :</b>${ap.length ? ap.map(x => `<div>${x}</div>`).join('') : '<div class="petit">rien pour l\'instant</div>'}</div></div>`;
  }).join('');
  p.innerHTML = `<div class="page-aug-boite"><button class="page-aug-x" data-fermer="1">✕</button><h2>🏅 Mes augmentes</h2>${cases}</div>`;
  p.classList.remove('cache');
}

let cameraSocle = null;
export function initSocle(scene, camera) { if (groupe) return; cameraSocle = camera; construire(scene); const boucle = () => { majSocle(performance.now() / 1000, camera); requestAnimationFrame(boucle); }; boucle(); }
globalThis.__ouvrirSocle = ouvrirPage; globalThis.__socle = () => ({ groupe, medaillons, camera: cameraSocle }); // tests
