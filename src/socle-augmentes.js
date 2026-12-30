// SOCLE DES AUGMENTES (17/12 soir, Louis : « un socle sur le bureau qui tient nos augmentes, avec 3 branches ; au bout des
// branches, nos augmentes. Quand on clique sur le socle, une page s'ouvre : nos augmentes, leur descriptif, et ce qu'elles
// nous ont apporté dans la partie (ex. combien de dégâts bonus sur les cafards) »).
// Un petit arbre en laiton posé sur le bureau pendant la partie ; au bout de chaque branche, un médaillon de la couleur de la
// rareté avec l'icône de l'augmente (vide et gris tant qu'elle n'est pas choisie). Interrupteur : globalThis.__SANS_SOCLE.
import * as THREE from 'three';
import { DESSUS_TABLE, rendreCliquable } from './ambiance3d.js';
import { partie, tutoSobre } from './match.js';
import { augmentesDe, etatAugmente, apportDe } from './augmentes.js';
import { TIER, NB_AUGMENTES } from './data/augmentes.js';
import { STAT, nb } from './stats.js';
import { ICONES } from './data/icones.js';
import { $ } from './outils.js';
import { modeleBrut } from './topMesh.js';
import { ARENE_R } from './config.js';
import { etatDuel } from './camSuivi.js';

// 18/12 (Louis : « il est un peu trop proche de l'arène, il peut la cacher ; le décaler un tout petit peu ») : écarté de l'arène.
// Anciennes places : [0.66, 0.2] et [-0.26, 0.68] (globalThis.__SOCLE_PRES).
const POSITION = globalThis.__SOCLE_PRES ? [0.66, 0.2] : [0.73, 0.24], POSITION_PORTRAIT = globalThis.__SOCLE_PRES ? [-0.26, 0.68] : [-0.29, 0.75]; // x, z sur le bureau : à droite de l'arène ; écran en hauteur (téléphone) : sous l'arène, à gauche
let groupe = null, medaillons = [], signature = '';
// v2 (18/12, Louis : « refaire le socle dans Blender… les pieds passent à travers les plaques… l'articuler mieux ») : modèle Blender
// (outils/blender/socle.py) à bras courbes ; chaque médaillon est tenu par un CARDAN : la fourche (etrier<i>) tourne sur le téton du
// bras, la lunette (cadre<i>) bascule entre ses deux pivots. Le médaillon regarde la caméra sans jamais traverser la fourche ni le bras
// (il tient dans une sphère plus petite que le demi-anneau de la fourche). Ancien arbre (médaillons qui flottent) : globalThis.__SOCLE_V1.
let v1 = null, v2 = null;
const ECHELLE_V2 = 0.06; // modèle à ×10 ; groupe déjà ×1,7
// v3 (18/12, Louis : « cette barre en métal en plein milieu gêne ») : la fourche barrait le médaillon ; le médaillon bascule
// désormais sur une CHARNIÈRE à son bord bas : son centre est HC au-dessus de l'axe (outils/blender/socle.py). Fourche : --fourche.
const HC = 0.345;
// SOCLE ADVERSE (18/12, Louis : « dans les défis joueur contre joueur, voir le socle adverse et les augmentes qu'il a pris, avec une
// autre couleur ») : même modèle, laiton → rouge carmin, dorures → chrome, lueur rouge (le rouge des adversaires, cf. COULEUR_TOILE).
// De l'autre côté de l'arène, seulement en duel. Interrupteur : globalThis.__SANS_SOCLE_ADVERSE.
const POSITION_ADV = [-0.73, 0.24], POSITION_ADV_PORTRAIT = [0.29, 0.75];
const TEINTE_ADV = { laiton: { color: 0x9e2633, metalness: 0.8, roughness: 0.3 }, or: { color: 0xdfe4ee, metalness: 1, roughness: 0.16 }, lueur: { color: 0xff4458, emissive: 0xff4458, emissiveIntensity: 2.5 } };
let adv = null;
// Place sur le bureau selon la taille de l'arène du moment (cafards 0,6 ; duel 0,35 : la caméra s'approche, et à place fixe les deux
// socles sortaient de l'écran en duel) : à 0,13 du bord de l'arène sur le côté (PC), ou sous l'arène (écran en hauteur).
const place = (camera, adverse) => globalThis.__SOCLE_PRES ? (camera && camera.aspect < 1 ? POSITION_PORTRAIT : POSITION).map((v, i) => i === 0 && adverse ? -v : v)
  : camera && camera.aspect < 1 ? [(adverse ? 1 : -1) * ARENE_R * 0.47, ARENE_R + 0.16] : [(adverse ? -1 : 1) * (ARENE_R + 0.13), 0.24];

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
  v1 = new THREE.Group(); groupe.add(v1);
  const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.014, 32), laiton); pied.position.y = 0.007;
  const tige = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.11, 12), laiton); tige.position.y = 0.068;
  v1.add(pied, tige);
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
    v1.add(br, m); medaillons.push(m);
  }
  rendreCliquable(groupe, null, 'acier').userData.clic.surClic = () => ouvrirPage();
  scene.add(groupe);
}

function construireV2(g = groupe, teinte = null) {
  const scn = modeleBrut('socle-augmentes'); if (!scn) return null;
  if (teinte) scn.traverse(o => { if (o.isMesh && teinte[o.material.name]) { const t = teinte[o.material.name]; o.material = o.material.clone(); for (const [k, v] of Object.entries(t)) o.material[k]?.isColor ? o.material[k].set(v) : (o.material[k] = v); } });
  scn.scale.setScalar(ECHELLE_V2); scn.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const cadres = [];
  for (let i = 0; i < NB_AUGMENTES; i++) {
    const etrier = scn.getObjectByName('etrier' + i), cadre = scn.getObjectByName('cadre' + i); if (!etrier || !cadre) return null;
    const disque = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.03, 40), vide); disque.rotation.x = Math.PI / 2; disque.position.y = HC;
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.21, 40), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })); face.position.set(0, HC, 0.017);
    const dos = face.clone(); dos.material = face.material; dos.rotation.y = Math.PI; dos.position.set(0, HC, -0.017);
    cadre.add(disque, face, dos); cadre.userData = { disque, face, etrier, phase: i * 2.1 }; cadres.push(cadre);
  }
  g.add(scn);
  return { scn, cadres };
}
const _c = new THREE.Vector3(), _p = new THREE.Vector3();
// Cardan : la fourche tourne autour de la verticale, la lunette bascule autour de l'axe de ses pivots → la face (+Z) regarde la caméra
function orienterCardan(cadre, camera, t) {
  const { etrier, phase } = cadre.userData;
  etrier.parent.worldToLocal(_c.copy(camera.position)); _c.sub(etrier.position);
  etrier.rotation.set(0, Math.atan2(_c.x, _c.z) + Math.sin(t * 1.6 + phase) * 0.12, 0);
  cadre.getWorldPosition(_p); etrier.parent.worldToLocal(_p); etrier.parent.worldToLocal(_c.copy(camera.position)); _c.sub(_p);
  cadre.rotation.set(-Math.atan2(_c.y, Math.hypot(_c.x, _c.z)) + Math.sin(t * 1.3 + phase) * 0.06, 0, 0);
}

function majMedaillons(l, liste = medaillons) {
  liste.forEach((m, i) => {
    const a = l[i], { disque, face } = m.userData;
    disque.material = a ? new THREE.MeshStandardMaterial({ color: new THREE.Color(TIER[a.tier].couleur), metalness: 0.6, roughness: 0.3, emissive: new THREE.Color(TIER[a.tier].couleur), emissiveIntensity: 0.25 }) : vide;
    face.material.map?.dispose(); face.material.map = a ? textureIcone(a.icone) : null; face.material.opacity = a ? 1 : 0; face.material.needsUpdate = true;
  });
}

function majSocleAdverse(t, camera) {
  const j = partie.adversaire, voir = !globalThis.__SANS_SOCLE_ADVERSE && !!partie.active && !tutoSobre() && partie.type === 'duel' && !!j && !!v2;
  if (!voir) { if (adv) adv.groupe.visible = false; return; }
  if (!adv) {
    const g = new THREE.Group(); g.position.y = DESSUS_TABLE; g.rotation.y = 0.5; g.scale.setScalar(1.7);
    const m = construireV2(g, TEINTE_ADV); if (!m) return;
    adv = { groupe: g, ...m, signature: null };
    rendreCliquable(g, null, 'acier').userData.clic.surClic = () => ouvrirPage(partie.adversaire, true);
    groupe.parent.add(g);
  }
  adv.groupe.visible = true;
  const [x, z] = place(camera, true); adv.groupe.position.x = x; adv.groupe.position.z = z; degager(adv.groupe);
  const l = augmentesDe(j), sig = (j.nom || '') + '|' + l.map(a => a.id).join();
  if (sig !== adv.signature) { adv.signature = sig; majMedaillons(l, adv.cadres); }
  if (camera) for (const c of adv.cadres) orienterCardan(c, camera, t);
}

// 25/12 : caméra basse des duels. Un socle entre l'objectif et les toupies s'efface en rapetissant ; derrière elles, il reste dans le décor.
function degager(g) {
  const devant = etatDuel.b > 0.1 && (g.position.x - etatDuel.x) * Math.sin(etatDuel.y) + (g.position.z - etatDuel.z) * Math.cos(etatDuel.y) > 0.05;
  const k = g.userData.taille = Math.max(0, Math.min(1, (g.userData.taille ?? 1) + (devant ? -0.06 : 0.06)));
  g.scale.setScalar(1.7 * k * k * (3 - 2 * k) || 1e-4); if (!k) g.visible = false;
}
export function majSocle(t = performance.now() / 1000, camera) {
  if (!groupe) return;
  majSocleAdverse(t, camera);
  groupe.visible = !globalThis.__SANS_SOCLE && !!partie.active && !tutoSobre(); // 25/12 : aussi dans le tutoriel (médaillons vides : pas d'augmente)
  if (!groupe.visible) return;
  const [x, z] = place(camera, false); groupe.position.x = x; groupe.position.z = z; degager(groupe);
  if (!v2 && !globalThis.__SOCLE_V1 && (v2 = construireV2())) { v1.visible = false; medaillons = v2.cadres; signature = ''; }
  if (v2) { v2.scn.visible = !globalThis.__SOCLE_V1; v1.visible = !!globalThis.__SOCLE_V1; if (globalThis.__SOCLE_V1) return; }
  const l = augmentesDe(partie.moi || {}), sig = l.map(a => a.id).join();
  if (sig !== signature) { signature = sig; majMedaillons(l); }
  if (v2) { if (camera) for (const c of v2.cadres) orienterCardan(c, camera, t); return; }
  for (const m of medaillons) { m.position.y = m.userData.base + Math.sin(t * 1.6 + m.userData.phase) * 0.003; // flottent doucement et regardent la caméra
    if (camera) m.lookAt(camera.position); } // face à la caméra (vue de dessus comprise)
}

// ---------------------------------------------------------------- La page « Mes augmentes »
const lignesApport = ap => {
  const l = [];
  if (ap.degatsCafards) l.push(`⚔️ +${nb(ap.degatsCafards)} dégâts bonus sur les gobelins`);
  if (ap.argent) l.push(`💰 +${nb(ap.argent)} 💰 gagnés`);
  if (ap.economise) l.push(`🏷️ ${nb(ap.economise)} 💰 économisés en boutique`);
  if (ap.pvBonus) l.push(`🎯 ${ap.pvBonus > 0 ? '+' : '−'}${nb(Math.abs(ap.pvBonus))} PV infligés en plus aux adversaires`);
  if (ap.pvGagnes) l.push(`❤️ +${nb(ap.pvGagnes)} PV gagnés`);
  if (ap.pvEvites) l.push(`🛡️ ${nb(ap.pvEvites)} PV de dégâts évités`);
  if (ap.pvPerdus) l.push(`💔 −${nb(ap.pvPerdus)} PV perdus en plus (contrepartie)`);
  for (const [s, v] of Object.entries(ap.points || {})) if (v) l.push(`📈 ${v > 0 ? '+' : '−'}${nb(Math.abs(v))} point${Math.abs(v) > 1 ? 's' : ''} de ${STAT[s]?.nom || s}`);
  return l;
};
function ouvrirPage(j = partie.moi, adverse = false) {
  let p = $('pageAugmentes');
  if (!p) { p = document.createElement('div'); p.id = 'pageAugmentes'; p.className = 'page-aug cache'; document.body.appendChild(p);
    p.addEventListener('click', e => { if (e.target === p || e.target.closest('[data-fermer]')) p.classList.add('cache'); }); }
  j ||= partie.moi || {};
  const l = augmentesDe(j);
  const cases = Array.from({ length: NB_AUGMENTES }, (_, i) => {
    const a = l[i];
    if (!a) return `<div class="aug-fiche vide"><div class="aug-tete"><span class="aug-ico">❔</span><b>Augmente ${i + 1}</b></div><div class="petit">Proposée avant le duel ${i + 1}.</div></div>`;
    const ap = lignesApport(apportDe(j, a.id)), etat = etatAugmente(j, a.id);
    return `<div class="aug-fiche" style="--tier:${TIER[a.tier].couleur}"><div class="aug-tete"><span class="aug-ico">${a.icone}</span><b>${a.nom}</b><small>${TIER[a.tier].icone} ${TIER[a.tier].nom}</small></div>
      <div class="aug-desc">${a.desc}</div>${etat ? `<div class="petit">État : ${etat}</div>` : ''}
      <div class="aug-apport"><b>Apporté dans cette partie :</b>${ap.length ? ap.map(x => `<div>${x}</div>`).join('') : '<div class="petit">rien pour l\'instant</div>'}</div></div>`;
  }).join('');
  p.innerHTML = `<div class="page-aug-boite"><button class="page-aug-x" data-fermer="1">✕</button><h2>🏅 ${adverse ? 'Augmentes de ' + (j.nom || "l'adversaire") : 'Mes augmentes'}</h2>${cases}</div>`;
  p.classList.remove('cache');
}

// 30/12 : le socle est construit et préparé pendant l'accueil ; la boucle le recache aussitôt
export function preparerSocle() {
  if (!groupe) return;
  if (!v2 && !globalThis.__SOCLE_V1 && (v2 = construireV2())) { v1.visible = false; medaillons = v2.cadres; signature = ''; }
  groupe.visible = true;
}
let cameraSocle = null;
export function initSocle(scene, camera) { if (groupe) return; cameraSocle = camera; construire(scene); const boucle = () => { majSocle(performance.now() / 1000, camera); requestAnimationFrame(boucle); }; boucle(); }
globalThis.__ouvrirSocle = ouvrirPage; globalThis.__socle = () => ({ groupe, medaillons, adv, camera: cameraSocle }); // tests
