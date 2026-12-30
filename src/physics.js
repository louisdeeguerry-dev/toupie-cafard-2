// Physique des toupies : déplacement, rebonds, chocs avec les cafards et entre toupies,
// et les pouvoirs repris du jeu 1 (critique, feu, second souffle, éclairs, tourbillon, agressivité).
import * as THREE from 'three';
import { scene } from './scene.js';
import { ARENE_R, PART_CARRE, MASSE_BASE, DEGATS_BASE, LASER_BASE, POUVOIRS_UNIQUES, TOILE_UNIQUE, TOILE_FREIN, TOILE_SANS_ROTATION, ROTATION_CAFARD, elanCoup, VITESSE_MAX_GLISSE, COMBAT, RAPPORT_COUP, BLOCAGE_GOBELINS } from './config.js';
import { reglesCombat, degatsUniques, degats, ecartAttaque, partRecue, degatsCafardRotation, referencesLancer, rotationApresUsure, vitesseApresGlisse, seuilChute as seuilRegle, tombe as tombeRegle, degatsCoup, rotationPerdueCoup, rotationPerdueMur, vitesseApresMur } from './combat.js'; // 19/12 : règles de combat de Louis
import { statsToupie, passifToupie, TOURS_ECLAIR, TOURS_TOILE, REBOND_BASE, FEU_REF, forceFeu, poidsCoup, elanDeBase, pouceSurLancer, pouvoirAvecLames, ampliDuel } from './stats.js';
import { creerToupie, libererToupie } from './topMesh.js';
import { fusionnerRigide } from './regroupement.js';
import { styleLames, calculerLames, ouvrirLames, geometrieLame, matiereLame } from './lamesFormes.js';
import { mergeGeometries } from '../vendor/jsm/loaders/BufferGeometryUtils.js';
import { familleTrainee, familleSet, EFFETS } from './skins.js';
import { trainee } from './fx.js';
import { cafards, toiles, poserToile } from './bugs.js';
import { suivreRelief } from './cuve2.js';
import { EFFETS_GROUPES, Lot } from './effetsGroupes.js'; // 30/12 : flammes en un seul envoi
import { creerLaser, pulserLaser, casserLaser, eclairFx, jetToile, majPouvoirsFx, viderPouvoirsFx } from './pouvoirsFx.js';
import { ampliFxActif, creerAmpliFx, majAmpliFx } from './amplificationFx.js'; // 28/12 : éclairs de l'Amplification

export const toupies = [];
// Relais des effets visuels vers l'invité d'un duel entre humains (1/12) : match.js y branche l'envoi réseau
export const relaisFx = { f: null };
// 28/12 (Louis : « il faut bien que les éclairs, la toile, la traînée de feu et le laser puissent faire des coups critiques. Et si on est à 100 % de
// critique et qu'on a de l'amplification, les dégâts sont doublés avec l'amplification ») : même chance (s.crit) et même ×critMult que le coup, contre
// les gobelins et en duel. Un tirage par éclair, par ligne de laser qui touche, par toile lancée (sa FORCE × critMult) et par paquet de brûlure (feu :
// jamais par image, donc rien ne dépend du nombre d'images par seconde). L'Amplification est ajoutée au coup AVANT le critique.
// Avant (le critique sur le seul coup de contact, Amplification ajoutée après) : globalThis.__CRIT_CONTACT_SEUL_28_12 = true
const CRIT_SEUL = () => !!globalThis.__CRIT_CONTACT_SEUL_28_12;
const tirerCrit = t => !!(t?.s?.crit && Math.random() < t.s.crit);
// Critique d'un pouvoir en duel (ou d'une toile) : rien ne se calcule ici, la partie affiche le 💥 (et le relaie à l'invité). (x, z, source, camp touché)
export const critPouvoirFx = { f: null };
const PAQUET_FEU_DUEL = 0.01; // feu en duel : un tirage de critique par 1 % de la rotation de départ brûlé (mêmes tirages à 30 ou 60 images/s)
const relais = (k, d) => relaisFx.f?.(k, d);
let idLaser = 0;
// DEGATS_BASE (2,6) et ROTATION_CAFARD (400) : src/config.js depuis le 18/12 (l'affichage des stats calcule le même coup)

// Terrain de duel actif (null = bureau neutre). Contre les cafards, toujours neutre.
let terrain = null;
export function choisirTerrain(t) { terrain = t || null; }
// En duel, les toupies se cherchent un peu (pour qu'il y ait plusieurs contacts)
let duel = false;
export function modeDuel(oui) { duel = !!oui; }
// ---------------------------------------------------------------- Règles du jeu (5/12, version nettoyée)
// UNE seule formule pour chaque chose, partout et tout le temps (contre les cafards comme en duel), sans plafond ni adoucissement.
// · Vie d'une toupie = sa rotation (tr/min). Sans contact, elle perd chaque seconde s.perte × sa vitesse de départ (stats.js).
//   Elle tombe sous son seuil (Équilibre × vitesse de départ). Elle ne « danse » que dans les derniers danseSeuil de sa marge.
// · Contact entre toupies (coup réciproque, chacune avec ses tr/min d'avant le choc) :
//   Δω de la cible = K × vitesse d'impact × poids ÷ poids de base × Lames × tr/min de l'attaquant ÷ 600 × Inertie de la cible,
//   vitesse d'impact = vitesse de rapprochement sur la ligne des centres + parRotation × tr/min moyens ÷ 600 (frottement des rotations).
//   Puis : critique (× critMult), Blocage (coup annulé), projection de la cible (projection × Δω ÷ poids).
// · Coup sur un cafard = DEGATS_BASE × Lames × (1 + 0,45 × vitesse ÷ 0,95 × poids ÷ poids de base) × tr/min ÷ ROTATION_CAFARD × critique.
// · Bords (8/12, Louis) : bord normal : vitesse gardée = vitesseBord (75 % de base, il faut ÉNORMÉMENT de Rebond pour dépasser 100 %) ;
//   trampoline : la toupie ACCÉLÈRE à chaque bande (+trampolineGain × (2 − q) : +5 % de base, +10 % à q = 0, sans maximum) ; collant : englue.
//   rotation perdue = neutreRotation × q (q = 1 avec le Rebond de base, 0 à 100 %).
// K : seul réglage global des dégâts entre toupies (tests/equilibrage/premier-coup.mjs et places.py).
const RAYON_STANDARD = 0.046; // rayon d'une toupie standard (stats.js)
// Effet des bords par terrain (affiché tel quel dans l'atelier, onglet Terrain : une seule source de vérité)
const BRAISES = { couleurs: [0xff6a1a, 0xffb020, 0xff3d00], forme: 'braise', monte: 0.2 };
export const BORDS = { neutreVitesse: 0.75, trampolineGain: 0.05, collantVitesse: 0.15, collantRotation: 0.04, collantRef: 0.4, neutreRotation: 0.02 };
const ROTATION_REF = 600; // rotation d'une toupie standard (stats.js : tours)
// 29/12 (Louis, vidéo « Exact elastic collisions » : « au moment du contact, avoir le même calcul que dans cette vidéo ») : entre deux toupies ADVERSES, choc
// parfaitement élastique (rebond 1 : quantité de mouvement et énergie conservées sur la ligne des centres), et plus de projection par les dégâts, qui ajoutait de la vitesse.
// Ancien (rebond 0,5 + projection 0,008) : globalThis.__CHOCS_AVANT_29_12 = true (avant le chargement)
export const CHOCS_AVANT = !!globalThis.__CHOCS_AVANT_29_12;
export const CHOC = {
  coutCafard: ROTATION_REF * 0.012, // tr/min perdus à chaque contact avec un gobelin (× Inertie) ; lu aussi par l'aide des stats (25/12)
  K: 40, parRotation: 0.15, vitessePropre: 0.8, // dégâts entre toupies (voir plus haut) ; vitessePropre (9/12) : part de la frappe qui vient de SA propre vitesse
  danseSeuil: 0.1, danseForce: 1.5, // la toupie ne danse que dans les derniers 10 % de sa marge avant la chute (11/12, Louis : « c'est quand elle n'a plus trop de vitesse qu'elle se met à danser » ; 20 % avant), un peu plus fort au bout
  penchSeuil: 0.2, // affichage : la toupie reste DROITE tant qu'il lui reste plus de 20 % de marge (gyroscope), puis penche de plus en plus (au carré)
  cuvette: 0, // pente de l'arène de duel vers le centre (m/s² par m) ; 6/12 : Louis préfère d'abord une arène plus petite (1 → 6,6 contacts par duel au lieu de 1,8)
  rebond: CHOCS_AVANT ? 0.5 : 1, // élasticité d'un choc entre deux toupies adverses (0,85 entre ses propres toupies)
  poussee: 0.12, delai: 0.2, projection: CHOCS_AVANT ? 0.008 : 0, // poussée sur le côté au contact, délai entre deux coups d'un même duo, projection
  // 25/12 (Louis : « un tout petit peu plus fort, mais pas plus loin ») : force du Tourbillon sur les GOBELINS seulement ; portée et duel inchangés.
  tornadeCafard: globalThis.__TORNADE_CAFARD_AVANT_25_12 ? 1 : 1.2,
  tornadeToupie: 0.4, feuToupie: 0.009 / RAPPORT_COUP /* 28/12 : f.force contient DEGATS_BASE ; duel inchangé */ /* avant le 26/12 (× force) */, feuRefGobelin: FEU_REF.gobelin, feuRefToupie: FEU_REF.toupie /* 26/12 (Louis) : par seconde et par passage, pour une force de 1 (forceFeu) : points de vie d'un gobelin, part de la rotation de départ d'une toupie */, toileFrein: globalThis.__TOILE_AVANT_26_12 ? 0.28 : TOILE_UNIQUE ? TOILE_FREIN : 0.03 /* 29/12 : le même nombre que contre un gobelin */, toileRotation: TOILE_SANS_ROTATION ? 0 : 0.013, piegeFrein: 0.25, piegeRotation: 0.02 /* 26/12 : piège de gobelin, à chaque ENTRÉE dedans (voir freiner) */, laserToupie: POUVOIRS_UNIQUES ? LASER_BASE / 100 : 0.03, /* 10/12 : +20 % (Louis : « augmenter un petit peu ») */ laserLong: 2, arcToupie: POUVOIRS_UNIQUES ? DEGATS_BASE / 100 : 0.02, /* 29/12 : les mêmes nombres que contre un gobelin (config.js) */ // pouvoirs contre les toupies
  masseRef: 1.72, vRefPouvoir: 0.244, arcPeriode: 3, // poids moyen (÷ poids de base) des tireurs et vitesse moyenne pendant la charge (mesurés)
};

// Les toupies sont un peu étirées en hauteur pour être lisibles vues de haut (la hauteur ne compte pas dans la physique)
const HAUTEUR_VUE = 1.35;
const PARTIES_MOBILES = ['gyro', 'fixe', 'balancier', 'ondule', 'bat', 'lamesRangees']; // animées une à une dans majToupies : jamais fusionnées avec le reste
// 30/12 : seules quelques pièces bougent sur la toupie (roulement, pendule, lueurs) ; leur liste est gardée une seconde au lieu de refouiller
// toute la toupie à chaque pas de calcul. Purement visuel. Ancien parcours : globalThis.__ALLEGE_AVANT = true
const animee = o => { const u = o.userData; return u.gyro || u.fixe || u.balancier || u.ondule != null || u.bat || o.material?.userData?.pulse; };
function parcourirAnimees(t, f) {
  if (globalThis.__ALLEGE_AVANT) return t.mesh.rotor.traverse(f);
  if (!t.animees || t.animeesRotor !== t.mesh.rotor || t.age - t.animeesAge > 1) { t.animees = []; t.animeesRotor = t.mesh.rotor; t.animeesAge = t.age; t.mesh.rotor.traverse(o => { if (animee(o)) t.animees.push(o); }); }
  for (const o of t.animees) f(o);
}
export const pieceMobile = o => PARTIES_MOBILES.some(c => o.userData[c] != null && o.userData[c] !== false);
export function creerToupieJeu(equipe, achats, camp, nivPieces = {}, { duel = false, skins = [] } = {}) {
  const s = statsToupie(equipe, achats, nivPieces);
  const mesh = creerToupie(equipe, nivPieces, skins); // chaque joueur montre SES skins
  fusionnerRigide(mesh.rotor, pieceMobile); // mêmes pièces, moins de dessins
  const k = s.rayon / 0.042; // le diamètre se voit
  mesh.racine.scale.set(k, HAUTEUR_VUE, k);
  // Halo au sol de la couleur du camp (vert = toi, rouge = adversaire) : on repère sa toupie d'un coup d'œil.
  // Il épouse le vrai rayon de la toupie (sa zone de contact), donc il ne ment pas sur la taille.
  // 17/12 soir (Louis : « trop large, ça gêne la vision, le mettre tout petit sous la toupie ») : fin liseré collé au bord de la toupie
  // (0,040 → 0,046, avant 0,043 → 0,058). Ancien : globalThis.__HALO_LARGE = true
  const halo = new THREE.Mesh(globalThis.__HALO_LARGE ? new THREE.RingGeometry(0.043, 0.058, 40) : new THREE.RingGeometry(0.040, 0.046, 48), new THREE.MeshBasicMaterial({
    color: camp === 'joueur' ? 0x3fff8a : 0xff5040, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.rotation.x = -Math.PI / 2; halo.position.y = 0.0015 / HAUTEUR_VUE; halo.userData.halo = true;
  mesh.racine.add(halo);
  // Skins mythiques (purement visuels) : traînée de la famille portée ; set complet (4 pièces, même famille) → aura au sol
  const famT = familleTrainee(equipe, skins), famS = familleSet(equipe, skins);
  if (famS) {
    const aura = new THREE.Mesh(new THREE.RingGeometry(0.062, 0.072, 48), new THREE.MeshBasicMaterial({
      color: EFFETS[famS].couleurs[1], transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: !globalThis.__DOUBLE_PASSE_AVANT }));
    aura.rotation.x = -Math.PI / 2; aura.position.y = 0.001 / HAUTEUR_VUE; aura.userData.aura = true;
    mesh.racine.add(aura);
  }
  creerLamesDeployees(mesh, s, equipe);
  if (s.amplification > 0) preparerAmpli({ mesh }); // 27/12 soir : sprites des charges créés d'avance (rien à créer en jeu)
  mesh.racine.visible = false;
  mesh.racine.traverse(o => { if (!o.userData.halo && !o.userData.aura) o.renderOrder = 7; }); // toupie dessinée après les toiles
  scene.add(mesh.racine);
  const t = {
    camp, equipe, s, passif: passifToupie(equipe), mesh, echelle: k,
    x: 0, z: 0, vx: 0, vz: 0, rotation: 0, rotationMax: 1, age: 0,
    errance: 0, erranceVit: 0, angle: 0, precession: 0,
    lancee: false, tombe: 0, carapace: passifToupie(equipe) === 'carapace',
    souffleRendu: 0, souffleN: 0, dernierChoc: -9, flammeT: 0,
    effet: famT ? EFFETS[famT] : null, famSet: famS, traineeT: 0,
  };
  toupies.push(t);
  return t;
}

export function retirerToupie(t) {
  t.mesh.lamesDeployees?.userData.lamesDeployees.inst.forEach(m => m.dispose()); t.mesh.lamesDeployees?.userData.lamesDeployees.poids?.dispose();
  libererToupie(t.mesh);
  const i = toupies.indexOf(t);
  if (i >= 0) toupies.splice(i, 1);
}

export function viderToupies() {
  while (toupies.length) retirerToupie(toupies[0]);
  for (const f of flammes) f.mesh.visible = false;
  flammes.length = 0;
  for (const f of flammesFx) f.mesh.visible = false; // flammes de l'invité : sinon des taches orange restaient figées sur le bureau
  flammesFx.length = 0;
  while (lasers.length) retirerSegment(lasers[0], false);
  viderPouvoirsFx();
}

// 29/12 (Louis : « le joueur perd autant de rotation que de vitesse, plus il est loin du parfait ») : part de la vitesse ET de la rotation données par la jauge
// (puissance 0 à 1 ; parfait = tout, son facteur est à part). Ancienne rotation (0,6 + 0,4 × puissance) : globalThis.__ROTATION_JAUGE_AVANT_29_12 = true
export const partJauge = puissance => 0.35 + 0.65 * Math.min(1, puissance);
const partRotation = puissance => globalThis.__ROTATION_JAUGE_AVANT_29_12 ? 0.6 + 0.4 * Math.min(1, puissance) : partJauge(puissance);
export function lancerToupie(t, x, z, dx, dz, puissance) {
  const n = Math.hypot(dx, dz) || 1;
  const v = t.s.vitesse * (puissance > 1 ? puissance : partJauge(puissance)); // lancer PARFAIT : COMBAT.FACTEUR_PARFAIT (Élan)
  Object.assign(t, {
    x, z, vx: (dx / n) * v, vz: (dz / n) * v,
    rotationMax: t.s.tours * partRotation(puissance) * (puissance > 1 ? puissance : 1),
    age: 0, lancee: true, tombe: 0, errance: Math.atan2(dz, dx), erranceVit: 0, souffleRendu: 0, souffleN: 0, laserDe: { x, z }, laserD: 0, charge: 0, ampliBord: false, poucesFaits: 0,
  });
  if (reglesCombat()) { // 19/12 (règle 1) : références du lancer ; la jauge (puissance 0 à 1) est gardée, le parfait (× COMBAT.FACTEUR_PARFAIT) ne change pas la base
    const parfait = puissance > 1, R = referencesLancer(t.s.tours * partRotation(puissance), t.s.vitesse * partJauge(puissance), parfait);
    Object.assign(t, { rotationMax: R.rotationLancer, rotBase: R.rotationBase, vitLancer: R.vitesseLancer, auMur: false, vx: (dx / n) * R.vitesseLancer, vz: (dz / n) * R.vitesseLancer });
  }
  t.vPouce0 = Math.hypot(t.vx, t.vz); // 26/12 : vitesse de SON lancer (Coup de pouce : jamais plus vite que ça)
  t.rotation = t.rotationMax;
  t.mesh.racine.visible = true;
  t.mesh.racine.position.set(x, 0, z);
  t.mesh.inclinaison.rotation.set(0, 0, 0);
}

// 27/12 (Louis) : Amplification. Un bord touché charge la toupie ; son prochain coup de CONTACT (corps ou lames, gobelin ou toupie) fait
// + s.amplification de dégâts, puis la charge est vidée. Rend le bonus du coup. Sans la stat : globalThis.__SANS_AMPLIFICATION (stats.js)
// 27/12 soir (Louis : « premier mur, petit halo ; deuxième mur à la suite, le halo se renforce ; troisième, une aura, limite des petits éclairs ;
// quatrième, vraiment surchargée ») : les charges se CUMULENT. t.charge = nombre de charges (0, 1, 2…) ; chaque vrai rebond sur un bord sans coup
// entre-temps en ajoute une ; le coup suivant fait + charges × s.amplification (toujours une addition, sans maximum), puis tout retombe à 0,
// même si le coup est bloqué. Un vrai rebond : il faut avoir quitté le bord de MARGE_AMPLI avant d'en gagner une autre (une toupie qui glisse
// ou reste collée au bord n'empile rien). Ancienne règle (une seule charge, à chaque bord) : globalThis.__AMPLI_UNE_CHARGE = true
export const MARGE_AMPLI = 0.005; // m
const uneCharge = () => !!globalThis.__AMPLI_UNE_CHARGE;
const prendreCharge = t => { const n = t.charge | 0; if (!n) return 0; t.charge = 0; return n * t.s.amplification; }; // valeurs fixes : des dégâts contre un gobelin (ancien jeu : une part du coup)
// Affichage selon le nombre de charges (aussi appelé par l'invité en ligne, match.js, avec le nombre reçu de l'hôte) :
// 1 : petit halo jaune discret · 2 : halo plus grand et plus vif · 3 : aura autour de la toupie + quelques petits éclairs dorés ·
// 4 : surchargée (aura forte, plus d'éclairs, légère pulsation) · 5 et plus : un peu plus à chaque charge, jusqu'à une taille maximale.
// Éclairs DORÉS (l'Arc électrique est bleu). À la dépense (n retombe à 0) : un éclat proportionnel au nombre de charges.
// n = false / undefined : toupie hors jeu, tout est éteint sans éclat. Fluide sur téléphone : matériaux partagés créés une seule fois,
// sprites de chaque toupie créés avec elle (preparerAmpli) ; à chaque image on ne fait que bouger, montrer ou cacher (aucune création).
const N_ECLAIRS = 8, FLASH_MS = 300;
let MA = null; // matériaux partagés
function texture(l, h, dessin) { const c = document.createElement('canvas'); c.width = l; c.height = h; dessin(c.getContext('2d'), l, h); return new THREE.CanvasTexture(c); }
function radial(g, n, arrets) { const d = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); for (const [o, c] of arrets) d.addColorStop(o, c); g.fillStyle = d; g.fillRect(0, 0, n, n); }
function materiauxAmpli() {
  if (MA) return MA;
  const sp = (map, opacity, rotation = 0) => new THREE.SpriteMaterial({ map, opacity, rotation, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false });
  const tHalo = texture(64, 64, (g, n) => radial(g, n, [...(ampliFxActif() ? [[0, 'rgba(255,214,110,.05)'], [0.42, 'rgba(255,205,90,.14)']] : [[0, 'rgba(255,214,110,.3)']]) /* 28/12 : centre plus clair, on voit la toupie */, [0.6, 'rgba(255,190,60,.55)'], [0.78, 'rgba(255,170,30,.35)'], [1, 'rgba(255,150,0,0)']]));
  const tAura = texture(128, 128, (g, n) => radial(g, n, [[0, 'rgba(255,220,120,0)'], [0.36, 'rgba(255,214,90,.08)'], [0.6, 'rgba(255,196,50,.42)'], [0.72, 'rgba(255,226,120,.6)'], [0.84, 'rgba(255,170,20,.25)'], [1, 'rgba(255,150,0,0)']]));
  const tEclat = texture(128, 128, (g, n) => radial(g, n, [[0, 'rgba(255,250,220,.75)'], [0.45, 'rgba(255,220,110,.35)'], [0.7, 'rgba(255,236,160,.9)'], [0.8, 'rgba(255,190,50,.45)'], [1, 'rgba(255,160,0,0)']]));
  const tEclair = texture(32, 64, (g, l, h) => { // petit éclair doré, pointe vers le haut de l'image (vers l'extérieur une fois tourné)
    const p = [[16, 62], [11, 44], [20, 36], [12, 20], [19, 12], [15, 2]];
    g.lineJoin = g.lineCap = 'round'; g.shadowColor = 'rgba(255,190,40,1)'; g.shadowBlur = 7;
    for (const [w, c] of [[5, 'rgba(255,196,40,.9)'], [2.2, 'rgba(255,248,200,1)']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
  });
  MA = {
    halo: [sp(tHalo, 1), sp(tHalo, 0.65), sp(tHalo, 0.85), sp(tHalo, 1)], // [0] : ancienne lueur (__AMPLI_UNE_CHARGE), puis niveaux 1, 2, 3 et plus
    aura: [sp(tAura, 0.55), sp(tAura, 0.9)], // niveau 3 ; niveau 4 et plus
    eclairs: Array.from({ length: N_ECLAIRS }, (_, k) => sp(tEclair, 1, -(k / N_ECLAIRS) * Math.PI * 2)), // un angle par éclair : il pointe vers l'extérieur
    eclat: [1, 0.78, 0.55, 0.34, 0.15].map(o => sp(tEclat, o)), // fondu de l'éclat en 5 pas
  };
  return MA;
}
// Sprites d'une toupie, créés une fois (avec la toupie si elle a de l'Amplification, sinon au premier besoin)
export function preparerAmpli(t) {
  if (t.mesh.ampli) return t.mesh.ampli;
  const M = materiauxAmpli(), r = t.mesh.racine, sprite = (m, ordre) => { const s = new THREE.Sprite(m); s.renderOrder = ordre; s.visible = false; s.position.y = 0.025; r.add(s); return s; };
  const a = t.mesh.ampli = {
    halo: sprite(M.halo[1], 8), aura: sprite(M.aura[0], 8), eclat: sprite(M.eclat[0], 9),
    eclairs: ampliFxActif() ? [] : M.eclairs.map(m => sprite(m, 9)), fx: ampliFxActif() ? creerAmpliFx(t.mesh) : null /* 28/12 : vrais éclairs, src/amplificationFx.js */, prochain: new Float64Array(N_ECLAIRS), niv: 0, flashT0: -1e9, flashN: 0,
  };
  t.mesh.lueurCharge = a.halo; // (nom gardé : tests, ancienne lueur)
  return a;
}
const S_HALO = [0.135, 0.105, 0.14, 0.15], S_AURA_MAX = 0.25;
export function majCharge(t, n) {
  const a = t.mesh.ampli;
  if (!a && !(n > 0)) return;
  const A = a || preparerAmpli(t), M = MA, now = performance.now(), hors = n === false || n == null;
  n = n === true ? 1 : Math.max(0, n | 0); // (ancien hôte en ligne : 1 = chargée)
  if (A.fx) majAmpliFx(t, A.fx, hors ? false : n, now);
  if (hors) { if (A.niv || A.eclat.visible) { A.halo.visible = A.aura.visible = A.eclat.visible = false; for (const e of A.eclairs) e.visible = false; } A.niv = 0; A.flashT0 = -1e9; return; }
  if (!n && A.niv > 0 && !uneCharge()) { A.flashT0 = now; A.flashN = A.niv; } // dépense : éclat
  A.niv = n;
  // halo
  A.halo.visible = n > 0;
  if (n > 0) {
    const ancien = uneCharge(), i = ancien ? 0 : Math.min(3, n), puls = n >= 4 && !ancien ? 1 + Math.min(0.14, 0.05 + 0.015 * (n - 4)) * Math.sin(now * 0.009) : 1;
    A.halo.material = M.halo[i]; A.halo.scale.setScalar(S_HALO[i] * puls);
    // aura (3 et plus)
    const aura = n >= 3 && !ancien; A.aura.visible = aura;
    if (aura) { A.aura.material = M.aura[n >= 4 ? 1 : 0]; A.aura.scale.setScalar(Math.min(S_AURA_MAX, n === 3 ? 0.2 : 0.22 + 0.01 * (n - 4)) * puls); }
    // éclairs : 3 au niveau 3, 5 au niveau 4, puis un de plus par charge (8 au plus) ; chacun clignote et change de place à son rythme
    const ne = ancien || n < 3 ? 0 : Math.min(N_ECLAIRS, n === 3 ? 3 : n + 1), rAura = Math.min(S_AURA_MAX, 0.2 + 0.012 * Math.max(0, n - 3)) * 0.42;
    for (let k = 0; k < A.eclairs.length; k++) {
      const e = A.eclairs[k], actif = ne > 0 && Math.floor(k * ne / N_ECLAIRS) !== Math.floor((k - 1) * ne / N_ECLAIRS); // ne éclairs répartis sur le tour
      if (!actif) { e.visible = false; continue; }
      if (now >= A.prochain[k]) {
        A.prochain[k] = now + 45 + Math.random() * (n >= 4 ? 80 : 130);
        e.visible = Math.random() < (n >= 4 ? 0.8 : 0.6);
        const ang = (k / N_ECLAIRS) * Math.PI * 2 + (Math.random() - 0.5) * 0.35, rr = rAura * (0.85 + Math.random() * 0.3);
        e.position.set(Math.sin(ang) * rr, 0.03, -Math.cos(ang) * rr); // repère de la racine (non tournée) ; le sprite est tourné vers l'extérieur (vue de dessus)
        const l = (n >= 4 ? 0.032 : 0.026) * (0.8 + Math.random() * 0.4); e.scale.set(l * 0.5, l, 1);
      }
    }
  } else { A.aura.visible = false; for (const e of A.eclairs) e.visible = false; }
  // éclat de la dépense : taille selon le nombre de charges dépensées, fondu en FLASH_MS
  const age = (now - A.flashT0) / FLASH_MS;
  A.eclat.visible = age >= 0 && age < 1;
  if (A.eclat.visible) { A.eclat.material = M.eclat[Math.min(4, Math.floor(age * 5))]; A.eclat.scale.setScalar((0.1 + 0.03 * Math.min(8, A.flashN)) * (0.7 + 0.6 * age)); }
}

export const enJeu = t => t.lancee && !t.tombe;
// 26/12 (Louis) : Coup de pouce. Toutes les toupies DEBOUT de la liste repartent dans la direction (dx, dz), à
// part × vitesse de leur lancer (part = s.pouce, stats.js), jamais plus vite que leur lancer, jamais plus lentement qu'avant ; la rotation ne change pas.
// 27/12 (Louis : « ça ne va pas annuler l'élan de base… tout droit 100 + horizontal 100 : 45 degrés ») : les élans s'ADDITIONNENT :
// vitesse après = vitesse du moment + part × élan de base, dans la direction du geste (plus de plafond). Ancienne règle : __POUCE_AVANT_27_12.
// Rend le nombre de toupies relancées. Une fois par lancer : chaque toupie retient qu'elle a reçu son geste (t.pouceFait, remis à zéro par un nouveau lancer).
// 27/12 soir (Louis) : part × élan DE BASE (stats.js, elanDeBase) : l'Élan, la jauge et le parfait n'y changent rien. Avant : __POUCE_ELAN_LANCER_27_12
export const poussee = t => Math.max(0, t.s.pouce || 0) * (pouceSurLancer() ? t.vPouce0 || t.s.vitesse : elanDeBase()); // m/s ajoutés par le geste (aussi : visée des bots, match.js)
export function coupDePouce(liste, dx, dz) {
  if (globalThis.__SANS_COUP_DE_POUCE) return 0;
  const n = Math.hypot(dx, dz);
  if (!Number.isFinite(n) || n < 1e-6) return 0;
  let k = 0;
  for (const t of liste || []) {
    if (!enJeu(t) || t.fige || t.pouceFait) continue; // un seul geste par lancer (chaque toupie le garde en mémoire)
    t.poucesFaits = (t.poucesFaits || 0) + 1; // 30/12 : la Couronne à deux réacteurs en donne 2 (s.pouces) ; pouceFait = plus aucun geste à faire
    if (t.poucesFaits >= (t.s.pouces || 1))
    t.pouceFait = true;
    if (globalThis.__POUCE_AVANT_27_12) { const vLancer = t.vPouce0 || t.s.vitesse, w = Math.max(Math.hypot(t.vx, t.vz), Math.min(1, t.s.pouce || 0) * vLancer); t.vx = (dx / n) * w; t.vz = (dz / n) * w; }
    else { const a = poussee(t); t.vx += (dx / n) * a; t.vz += (dz / n) * a; }
    k++;
    relais('pouce', { x: +t.x.toFixed(4), z: +t.z.toFixed(4) });
  }
  return k;
}
// 19/12 (règle 3) : seuil de chute = rotation de BASE du lancer × Équilibre (le parfait ne le change pas) ; chute dès rotation ≤ seuil,
// vérifiée aussi juste après un choc. Avant : rotation < rotation de départ (parfait compris) × Équilibre
export const seuilDe = t => reglesCombat() ? seuilRegle(t.rotBase ?? t.rotationMax, t.s.seuilChute) : t.rotationMax * t.s.seuilChute;
const sousSeuil = t => reglesCombat() ? tombeRegle(t.rotation, seuilDe(t)) : t.rotation < seuilDe(t);
const scRel = t => reglesCombat() ? seuilDe(t) / t.rotationMax : t.s.seuilChute; // seuil en part de la rotation de départ (danse, affichage)
function verifierChute(t, cb) { if (reglesCombat() && enJeu(t) && sousSeuil(t)) { t.tombe = 0.001; cb.chute?.(t); } }

// ---------------------------------------------------------------- Arc électrique (bobine Tesla)
// Éclair à distance sur l'ennemi le plus proche : toupie adverse (duel) ou cafard, puis quelques rebonds plafonnés entre cafards
// voisins (dégâts divisés par deux à chaque rebond). Sans cible à portée, la charge attend (aucun gaspillage, aucun tir dans le vide).
// 26/12 (Louis : « proportionnel au dégât de la toupie », « une toupie lourde […] est un peu moins ralentie », « tout soit linéaire ») :
// FREINAGE d'une toupie prise dans une toile. x = réglage × force ÷ poids × part reçue (Inertie) ; vitesse ÷ (1 + x) : deux fois plus de force = deux fois
// plus de ralentissement, et jamais d'arrêt, sans plafond. Rotation perdue (pièges de gobelins seulement depuis le 30/12) : suit la même force. Force d'une toile = Toile × Dégâts (Lames) de la toupie
// qui l'a lancée. Avant : globalThis.__TOILE_AVANT_26_12 = true
const TOILE_AVANT = () => globalThis.__TOILE_AVANT_26_12;
// Pièges des gobelins : même formule, force 1. Avant (frein continu, la toupie s'arrêtait dedans) : globalThis.__PIEGES_AVANT_26_12 = true
const PIEGES_AVANT = () => globalThis.__PIEGES_AVANT_26_12;
function freiner(t, force, frein, rotation) {
  const f = force * Math.max(0, t.s.inertie ?? 1) / (t.s.masse / MASSE_BASE), k = 1 / (1 + frein * f); // part reçue ≤ 0 : insensible (comme aux coups)
  t.vx *= k; t.vz *= k; t.rotation -= t.rotationMax * rotation * f;
}
// Lance-toile : une petite toile part vers l'ennemi le plus proche (toupie adverse, sinon cafard) et se pose au sol, à portée.
// C'est un piège : elle n'englue que les toupies adverses (et les cafards) qui passent dessus.
function lancerToile(t) {
  const s = t.s;
  let cible = null, bd = 9;
  for (const o of toupies) if (o.lancee && !o.tombe && o.camp !== t.camp) { const d = Math.hypot(o.x - t.x, o.z - t.z); if (d < bd) { bd = d; cible = o; } }
  if (!cible) for (const o of cafards) if (!o.mort && o.chute <= 0) { const d = Math.hypot(o.x - t.x, o.z - t.z); if (d < bd) { bd = d; cible = o; } }
  const a = cible ? Math.atan2(cible.z - t.z, cible.x - t.x) + (Math.random() - 0.5) * 0.6 : Math.random() * Math.PI * 2;
  const d = Math.min(cible ? bd : s.toilePortee * 0.6, s.toilePortee);
  // Taille de la toile (Louis, 30/11) : suit le POIDS de la toupie (÷ poids moyen mesuré), pas sa vitesse (qui fait la cadence)
  const rayon = s.toileR * Math.sqrt(Math.max(0, s.masse) / MASSE_BASE / CHOC.masseRef); // 8/12 : ni taille maximale ni minimale (Louis) // racine : la SURFACE suit le poids // racine : la SURFACE suit le poids
  let x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d;
  const dc = Math.hypot(x, z), lim = ARENE_R - rayon; if (dc > lim) { x *= lim / dc; z *= lim / dc; }
  // Jet de soie : la toile vole jusqu'au point visé (0,3 s) et ne devient un piège qu'à l'arrivée
  const crit = !CRIT_SEUL() && tirerCrit(t); // 28/12 : une toile critique a sa FORCE × critMult (freinage et rotation perdue des toupies). Les gobelins, eux, sont
  // ralentis d'un ×0,25 fixe qui ne lit pas la force (bugs.js) : chez eux le critique de la toile ne change rien, donc pas de 💥 hors duel (29/12, TOILE_UNIQUE : même loi, donc le critique et le 💥 valent aussi contre eux)
  jetToile(t, x, z, t.camp, 0.3, () => { poserToile(x, z, rayon, s.toileDuree, t.camp, (TOILE_AVANT() ? s.toile : pouvoirAvecLames(s.toile, s, 'toile') /* 27/12 : + part fixe des Lames */) * (crit ? s.critMult : 1)); if (crit && (duel || TOILE_UNIQUE)) critPouvoirFx.f?.(x, z, 'toile', null); });
  relais('j', { dx: t.x, dz: t.z, x, z, r: rayon, vie: s.toileDuree, camp: t.camp });
}
// Bobine Tesla et Lance-toile (Louis, 30/11) : chaque stat ne compte qu'UNE fois.
// · CADENCE (éclairs, toiles) = vitesse de ROTATION (tours) × FROTTEMENT (vitesse de DÉPLACEMENT) : voir frottement().
// · FORCE (dégâts de l'éclair, taille de la toile) = poids (une toupie lourde génère plus d'électricité / de soie) × Lames × Arc,
//   SANS les vitesses. ÷ CHOC.masseRef (poids moyen des tireurs, mesuré) : en moyenne, rien ne change.
// 4/12 (Louis) : la cadence des éclairs et des toiles croît LINÉAIREMENT avec la vitesse de déplacement, sans plafond
const frottement = t => 0.5 + 0.5 * Math.hypot(t.vx, t.vz) / CHOC.vRefPouvoir; // ×0,5 à l'arrêt, ×1 à 24 cm/s, ×1,5 à 49 cm/s, ×2 à 73 cm/s…
function forceElectrique(t) {
  const m = poidsCoup(t.s);
  if (globalThis.__arcMesures) globalThis.__arcMesures.push(m);
  return m / CHOC.masseRef;
}
function tirerArc(t, cb) {
  const s = t.s, portee = s.arcPortee;
  let cible = null, bd = portee;
  for (const o of toupies) if (o.lancee && !o.tombe && o.camp !== t.camp) { const d = Math.hypot(o.x - t.x, o.z - t.z); if (d < bd) { bd = d; cible = o; } }
  if (cible) { // duel : comme un coup de la toupie (ses lames comptent)
    dessinerEclair(t, cible);
    const crit = !CRIT_SEUL() && tirerCrit(t); // 28/12 : un tirage par éclair
    cible.rotation -= cible.rotationMax * CHOC.arcToupie * pouvoirAvecLames(s.arc, s, 'arc', forceElectrique(t), 1 / CHOC.masseRef) * (crit ? s.critMult : 1); cible.flash = 1;
    if (crit) critPouvoirFx.f?.(cible.x, cible.z, 'arc', cible.camp);
    cb.eclair?.(cible); return true;
  }
  let c = null; bd = portee;
  for (const o of cafards) if (!o.mort && o.chute <= 0) { const d = Math.hypot(o.x - t.x, o.z - t.z); if (d < bd) { bd = d; c = o; } }
  if (!c) return false; // pas de cible à portée : la charge attend
  dessinerEclair(t, c);
  frapperCafard(t, c, DEGATS_BASE * pouvoirAvecLames(s.arc, s, 'arc', forceElectrique(t), 1 / CHOC.masseRef), cb, true, false, 0, !CRIT_SEUL(), 'arc'); // un coup de la toupie, sans propagation (28/12 : avec son critique)
  cb.eclair?.(c);
  return true;
}

// ---------------------------------------------------------------- Laser (terrain miné)
// Garde-fous (sinon il finirait par tuer tous les cafards) : nombre de lignes limité, durée de vie courte, chaque ligne
// ne touche qu'UNE fois chaque cafard et chaque toupie, et sa toupie paie le laser en rotation.
const lasers = [];
const matLaser = new THREE.MeshBasicMaterial({ color: 0xff3348, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
const geoLaser = new THREE.BoxGeometry(1, 0.002, 0.008);
function nouveauSegment(t) {
  const a = t.laserDe, b = { x: t.x, z: t.z };
  t.laserDe = b;
  // Une fine barre lumineuse (une ligne WebGL ne fait qu'un pixel : invisible)
  const l = creerLaser(a, b); // faisceau lumineux qui se tend (pouvoirsFx.js)
  const id = ++idLaser; relais('l', { id, a, b, duree: t.s.laserDuree });
  lasers.push({ a, b, t: 0, toupie: t, ligne: l, touches: new Set(), id });
}
function retirerSegment(s, eclate = true) { relais('lc', { id: s.id, eclate }); casserLaser(s.ligne, eclate); lasers.splice(lasers.indexOf(s), 1); } // éclate en flash (touché) ou s'éteint
const distSeg = (p, a, b) => { const dx = b.x - a.x, dz = b.z - a.z, L = dx * dx + dz * dz || 1e-9, k = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / L)); return Math.hypot(p.x - a.x - k * dx, p.z - a.z - k * dz); };
function majLaser(dt, cb) {
  for (let i = lasers.length - 1; i >= 0; i--) {
    const s = lasers[i], T = s.toupie;
    s.t += dt;
    const reste = T.s.laserDuree - s.t;
    pulserLaser(s.ligne, Math.min(1, reste), dt);
    if (reste <= 0 || T.tombe) { retirerSegment(s, false); continue; } // (10/12, Louis) : la toupie tombée, ses lasers s'éteignent
    if (s.t < 0.15) continue; // la ligne s'arme un instant après sa pose (la toupie qui la trace ne la casse pas)
    // La PREMIÈRE chose qui traverse la ligne la casse et prend les dégâts : un cafard, ou une toupie adverse
    let victime = cafards.find(c => !c.mort && c.chute <= 0 && distSeg(c, s.a, s.b) < c.r * 0.6);
    const longueur = Math.hypot(s.b.x - s.a.x, s.b.z - s.a.z) / (2 * ARENE_R) * CHOC.laserLong; // plus la ligne est longue, plus elle fait mal (une diagonale ≈ 2 coups)
    if (victime) { retirerSegment(s); frapperCafard(T, victime, LASER_BASE * pouvoirAvecLames(T.s.laser, T.s, 'laser') * longueur /* 10/12 : × 1,2 (LASER_BASE, config.js) */, cb, true, false, 0, !CRIT_SEUL(), 'laser'); continue; } // 28/12 : un tirage quand la ligne touche
    victime = toupies.find(o => o.lancee && !o.tombe && o.camp !== T.camp && distSeg(o, s.a, s.b) < o.s.rayon * 0.7);
    if (victime) { retirerSegment(s); const crit = !CRIT_SEUL() && tirerCrit(T); victime.rotation -= victime.rotationMax * CHOC.laserToupie * (globalThis.__LASER_SANS_LAMES_DUEL ? T.s.laser : pouvoirAvecLames(T.s.laser, T.s, 'laser')) * longueur * (crit ? T.s.critMult : 1); victime.brulure = 0.3; if (crit) critPouvoirFx.f?.(victime.x, victime.z, 'laser', victime.camp); } // 27/12 (Louis : « comme les gobelins ») : en duel aussi, + part fixe des Lames ; ancien : globalThis.__LASER_SANS_LAMES_DUEL = true
  }
}

// ---------------------------------------------------------------- Traînée de feu
const flammes = [];
const flammeGeo = new THREE.CircleGeometry(1, 12);
const reserveFlammes = [];
const lotFlammes = EFFETS_GROUPES && new Lot(flammeGeo, { blending: globalThis.__LASER_AVANT ? THREE.AdditiveBlending : THREE.NormalBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, { ordre: 4, relief: true });
// 26/12 (Louis) : dégâts selon le poids, la rotation (à la pose) et les Lames de la toupie qui pose le feu (forceFeu, stats.js) ; les points de Feu n'allongent
// que la durée ; 1 passage = 1 × les dégâts (2 passages au même endroit = 2 ×). Dégâts fixes : globalThis.__FEU_FIXE_26_12 = true
// Une flamme tous les 3 cm : plusieurs flammes d'un MÊME passage touchent la cible. Elles sont numérotées (toupie.flammeNo) : une suite de numéros
// qui se suivent = un passage. Ancienne règle (force × Feu × Lames, additionnée flamme par flamme) : globalThis.__FEU_AVANT_26_12 = true
const FEU_AVANT = () => !!globalThis.__FEU_AVANT_26_12;
const PAQUET_FEU = 0.5 * RAPPORT_COUP; // la brûlure s'applique par paquets de 0,59 PV (28/12 : 0,5 avant, même coup partout)
let numeroCible = 0, poseur = null; // poseur : la dernière toupie dont une flamme touche la cible (c'est elle qui écrase le gobelin)
function passagesDeFeu(x, z, marge, camp) { // somme des forces des passages de feu sur la cible (chaque passage compte la force de SES flammes, voir forceFeu ; camp : celui de la cible, ses propres flammes ne comptent pas)
  let n = 0; numeroCible++; poseur = null;
  for (const f of flammes) { // dans l'ordre de pose
    const p = f.toupie; if (!p || (camp !== undefined && p.camp === camp) || Math.hypot(x - f.x, z - f.z) > f.r + marge) continue;
    if (p.feuCible !== numeroCible || p.feuVu !== f.no - 1) n += f.force;
    p.feuCible = numeroCible; p.feuVu = f.no; poseur = p;
  }
  return n;
}
function nouvelleFlamme(x, z, r, duree, force, toupie) {
  let mesh = reserveFlammes.find(m => !m.visible);
  if (!mesh) {
    mesh = new THREE.Mesh(flammeGeo, suivreRelief(new THREE.MeshBasicMaterial({ color: globalThis.__LASER_AVANT ? 0xff7a1a : 0xff6a0c, transparent: true, opacity: 0.7, depthWrite: false, blending: globalThis.__LASER_AVANT ? THREE.AdditiveBlending : THREE.NormalBlending /* 25/12 : visible aussi sur un sol clair */, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })));
    mesh.userData.relief = true;
    mesh.renderOrder = 4; // après taches/ombres du sol, avant toiles (5) et faisceaux (6)
    mesh.rotation.x = -Math.PI / 2;
    scene.add(mesh); if (lotFlammes) lotFlammes.suivre(mesh);
    reserveFlammes.push(mesh);
  }
  mesh.visible = true;
  mesh.position.set(x, 0.0015, z);
  mesh.scale.setScalar(r);
  if (toupie) toupie.flammeNo = (toupie.flammeNo || 0) + 1;
  flammes.push({ x, z, r, t: 0, duree, force, toupie, mesh, no: toupie?.flammeNo });
}

// Flammes PUREMENT visuelles (6/12) : chez l'invité d'un duel entre joueurs, qui n'a pas la physique, la traînée de feu de chaque
// toupie est redessinée le long de son trajet (match.js, majInvite). Elles ne brûlent rien : c'est l'hôte qui calcule les dégâts.
const flammesFx = [];
export function flammeFx(x, z, r, duree) { nouvelleFlamme(x, z, r, duree, 0, null); flammesFx.push(flammes.pop()); }
export function majFlammesFx(dt) {
  for (let i = flammesFx.length - 1; i >= 0; i--) {
    const f = flammesFx[i]; f.t += dt;
    f.mesh.material.opacity = 0.7 * (1 - f.t / f.duree); f.mesh.scale.setScalar(f.r * (1 + 0.3 * Math.sin(f.t * 20)));
    if (f.t > f.duree) { f.mesh.visible = false; flammesFx.splice(i, 1); }
  }
}

// ---------------------------------------------------------------- Éclairs (visuels)
const eclairs = [];
function dessinerEclair(a, b) {
  eclairFx(a, b); // vrai zigzag scintillant (pouvoirsFx.js)
  relais('e', { ax: a.x, az: a.z, bx: b.x, bz: b.z });
}

// ---------------------------------------------------------------- Coups sur les cafards
function frapperCafard(t, c, degats, cb, depuisEclair = false, fixe = false, bonus = 0, peutCrit = !depuisEclair, source = null) { // 28/12 : peutCrit (« peut faire un critique ») est séparé de depuisEclair (« ne se propage pas ») ; source : 'eclair', 'arc', 'laser', 'feu' (affichage) // bonus (27/12) : Amplification, coup de contact seulement ; fixe (26/12) : dégâts du feu, qu'aucune augmente ne change
  let crit = false;
  const plusAugCafards = !fixe && !globalThis.__MULTIPLICATIONS_27_12 ? t.s.plusCafards || 0 : 0; // 27/12 : +X dégâts par coup (valeurs fixes)
  if (!fixe) { if (globalThis.__MULTIPLICATIONS_27_12) degats *= t.s.multCafards || 1; else degats += plusAugCafards; } // 15/12 : augmentes Insecticide (dégâts sur les cafards seulement)
  if (CRIT_SEUL()) peutCrit = !depuisEclair;
  if (peutCrit && t.s.crit && Math.random() < t.s.crit) crit = true;
  const armure = d => c.armure ? (d * d) / (d + c.armure) : d; // cafard blindé : l'armure absorbe surtout les petits coups (3/12 : sans plancher)
  let sansCrit = null; // 28/12 : base des éclairs en chaîne (chacun tire son propre critique)
  if (globalThis.__MULTIPLICATIONS_27_12) { if (crit || bonus) degats *= (crit ? t.s.critMult : 1) + bonus; } // ancien : l'Amplification était un % du coup, ajouté au multiplicateur du critique
  else if (CRIT_SEUL()) { if (crit) degats *= t.s.critMult; degats += bonus; } // 27/12 (valeurs fixes) : +X dégâts, ajoutés une seule fois, jamais multipliés par le critique
  else { degats += bonus; sansCrit = armure(degats); if (crit) degats *= t.s.critMult; } // 28/12 : (coup + charges) × critique
  degats = armure(degats);
  c.vie -= degats; c.flash = 1;
  if (plusAugCafards && t.s.noterCafards) t.s.noterCafards(plusAugCafards); // 27/12 (valeurs fixes)
  else if (!fixe && globalThis.__MULTIPLICATIONS_27_12 && t.s.noterCafards && (t.s.multCafards || 1) !== 1) t.s.noterCafards(degats * (1 - 1 / t.s.multCafards)); // 17/12 soir : dégâts bonus des augmentes (socle)
  if (c.vie <= 0 && !c.mort) {
    c.mort = 0.001;
    if (t.s.souffle) { // Second souffle
      const gain = t.s.souffle * t.rotationMax * 0.5 ** (t.souffleN || 0); // ÷2 à chaque cafard (Louis, 8/12 : sinon la toupie tourne à l'infini) ; le 1er gain, lui, n'a pas de maximum
      t.souffleN = (t.souffleN || 0) + 1; t.rotation += gain; /* 8/12 : plus de maximum (Louis) — le souffle peut dépasser la rotation de départ */ t.souffleRendu += gain;
    }
    cb.tue?.(c, t, crit, source, degats);
  } else if (c.vie > 0) cb.touche?.(c, t, degats, crit, source);
  // Éclairs en chaîne
  if (!depuisEclair && t.s.eclair && Math.random() < t.s.eclair) {
    let de = c, deja = new Set([c]);
    for (let i = 0; i < t.s.eclairRebonds; i++) {
      let best = null, bd = 0.2;
      for (const o of cafards) if (!o.mort && o.chute <= 0 && !deja.has(o)) { const d = Math.hypot(o.x - de.x, o.z - de.z); if (d < bd) { bd = d; best = o; } }
      if (!best) break;
      dessinerEclair(de, best);
      deja.add(best);
      frapperCafard(t, best, (sansCrit ?? degats) * t.s.eclairDegats, cb, true, false, 0, !CRIT_SEUL(), 'eclair'); // 28/12 : un tirage de critique par éclair, sans nouvelle propagation
      de = best;
    }
    cb.eclair?.(c);
  }
}

// cb : { touche(cafard, toupie, degats, crit), tue(cafard, toupie, crit), choc(a, b, perte, bloque), mur(toupie), chute(toupie), eclair(cafard) }
const SANS_ANTI_TRAVERSEE_GOBELINS = !!globalThis.__SANS_ANTI_TRAVERSEE_GOBELINS;
// 27/12 (docs/IDEES-STATS.md) : Lames déployables. Portée au-delà du bord = points × POINT (s.deploie, m) × ouverture du moment.
// 28/12 (Louis : « le 0 % des lames, c'est le pourcentage de l'Équilibre ») : ouverture = (rotation − seuil de chute) ÷ (rotation d'un lancer normal
// à fond de CETTE toupie − son seuil de chute), jamais sous 0 : 100 % après un lancer normal à fond, 0 % pile quand elle tombe, linéaire entre les deux.
// Seuil 25 % : environ 113 % après un parfait, 50 % à 62,5 % de rotation. Seuil négatif compté comme 0. La même ouverture pour toucher, dessiner et envoyer à l'invité.
const LAMES_ZERO_AVANT = () => !!globalThis.__LAMES_ZERO_AVANT_28_12; // Ancien jeu (portée = rotation ÷ lancer normal à fond, encore un quart ouvertes à la chute) : globalThis.__LAMES_ZERO_AVANT_28_12 = true
export function ouvertureLames(t) {
  if (LAMES_ZERO_AVANT()) return Math.max(0, t.rotation / t.s.tours);
  const part = Math.max(0, t.s.seuilChute || 0); if (part >= 1) return 0; // seuil au-dessus du lancer : elle tombe aussitôt
  return Math.max(0, (t.rotation - Math.max(0, seuilDe(t))) / (t.s.tours * (1 - part)));
}
const ouvertureParfait = s => { const part = Math.min(0.9, Math.max(0, s.seuilChute || 0)); return LAMES_ZERO_AVANT() ? COMBAT.FACTEUR_PARFAIT : (COMBAT.FACTEUR_PARFAIT - part) / (1 - part); }; // longueur des lames dessinées
export const porteeLames = t => globalThis.__SANS_LAMES_DEPLOYABLES || !(t.s.deploie > 0) ? 0 : LAMES_ZERO_AVANT() ? Math.max(0, t.s.deploie * t.rotation / t.s.tours) : t.s.deploie * ouvertureLames(t);
// Le segment (x0, z0) → (x1, z1) passe-t-il à moins de R du point (cx, cz) ?
function passeA(x0, z0, x1, z1, cx, cz, R) {
  const mx = x1 - x0, mz = z1 - z0, L2 = mx * mx + mz * mz;
  if (!(L2 > 0)) return false;
  const u = Math.max(0, Math.min(1, ((cx - x0) * mx + (cz - z0) * mz) / L2));
  return Math.hypot(x0 + mx * u - cx, z0 + mz * u - cz) < R;
}
export function majToupies(dt, cb) {
  // En duel, l'usure ne commence que quand les DEUX camps ont lancé : l'ordre de lancer ne décide pas du duel
  const usureActive = !duel || new Set(toupies.filter(t => t.lancee).map(t => t.camp)).size > 1;
  for (const t of toupies) {
    t.px0 = null; // (anti-traversée : remis à chaque image, pour qu'une toupie non déplacée ne garde pas un vieux point de départ)
    if (!t.lancee) continue;
    if (t.tombe) { animerChute(t, dt); continue; }
    if (t.fige) continue; // fin de duel : image figée (Louis, 30/11) ; seule la perdante finit sa chute
    // 19/12 soir (règle 3) : seuil vérifié AVANT l'usure : une rotation de base ≤ 0 (seuil ≤ 0) tombe dès le lancer ; sinon le max(0, …) de l'usure
    // la remonterait à 0, au-dessus d'un seuil négatif, et elle ne tomberait jamais
    if (reglesCombat() && sousSeuil(t)) { t.tombe = 0.001; cb.chute?.(t); continue; }
    const s = t.s, ratio = t.rotation / t.rotationMax;

    // Dérive : la toupie « danse »
    t.erranceVit = Math.max(-2.5, Math.min(2.5, t.erranceVit + (Math.random() - 0.5) * 10 * dt));
    t.errance += t.erranceVit * dt;
    // 5/12 (Louis) : une toupie qui tourne vite est STABLE, elle ne danse qu'en fin de course : à partir des derniers
    // CHOC.danseSeuil (20 %) de sa marge avant la chute, de plus en plus ; une toupie lourde danse moins (× poids de base ÷ poids).
    // Une toupie endurante et lourde lancée au centre y reste immobile. (Avant : elle dansait d'autant plus qu'elle tournait vite.)
    const sc = scRel(t), marge = (ratio - sc) / (1 - sc), vacille = marge >= CHOC.danseSeuil ? 0 : 1 - Math.max(0, marge) / CHOC.danseSeuil;
    const danse = s.derive * vacille * CHOC.danseForce * (MASSE_BASE / s.masse);
    let ax = Math.cos(t.errance) * danse, az = Math.sin(t.errance) * danse;

    // Flair : contre les cafards, la toupie est un peu attirée par le cafard le plus proche (moins de temps morts dans un coin)
    // 20/12 (Louis : seulement des déplacements aléatoires, la danse) : Flair retiré ; il revient avec globalThis.__FLAIR = true
    if (!duel && globalThis.__FLAIR) {
      let best = null, bd = 0.5;
      for (const c of cafards) if (!c.mort && c.chute <= 0) { const d = Math.hypot(c.x - t.x, c.z - t.z); if (d < bd) { bd = d; best = c; } }
      for (const o of toupies) if (o.camp !== t.camp && enJeu(o)) { const d = Math.hypot(o.x - t.x, o.z - t.z); if (d < bd) { bd = d; best = o; } }
      const att = 0.06;
      if (best) { ax += ((best.x - t.x) / bd) * att * ratio; az += ((best.z - t.z) / bd) * att * ratio; }
    }
    // Terrain « cuve » : le plateau est creusé, les toupies glissent vers le centre
    // Arène de duel légèrement creusée (CHOC.cuvette, cercles au sol) : les toupies qui ralentissent glissent vers le centre et s'y rencontrent
    if (terrain === 'cuve') { ax -= t.x * 1.1; az -= t.z * 1.1; } else if (duel) { ax -= t.x * CHOC.cuvette; az -= t.z * CHOC.cuvette; }
    t.vx += ax * dt; t.vz += az * dt;
    const fr = Math.exp(-s.frottement * dt); // frottement au sol (Glisse)
    if (reglesCombat()) { // 19/12 (règle 2) : perte LINÉAIRE et fixe = vitesse de lancer × % de Glisse par seconde (avant : × e^(−frottement·dt))
      const v = Math.hypot(t.vx, t.vz), nv = vitesseApresGlisse(v, t.vitLancer ?? s.vitesse, s.perteDepl, dt);
      if (v > 0) { t.vx *= nv / v; t.vz *= nv / v; }
    } else if (fr > 1) { // 18/12 (étape 5) : Glisse négative → la toupie accélère en glissant, sans dépasser VITESSE_MAX_GLISSE (ni ralentir si elle va déjà plus vite)
      const v = Math.hypot(t.vx, t.vz), k = v > 0 ? Math.min(fr, Math.max(1, VITESSE_MAX_GLISSE / v)) : 1;
      t.vx *= k; t.vz *= k;
    } else { t.vx *= fr; t.vz *= fr; }
    t.px0 = t.x; t.pz0 = t.z; // 27/12 : position au début de l'image (anti-traversée)
    t.x += t.vx * dt; t.z += t.vz * dt;

    // Rebonds sur les bords (Rebond ; en duel, le terrain peut changer les bords)
    const r = s.rayon;
    // Stat Rebond : q = 1 avec le Rebond de base, 0 à 100 % (moins de rotation perdue au bord) ; un malus le fait dépasser 1
    const q = (1 - s.rebond) / (1 - REBOND_BASE);
    const mur = () => {
      if (terrain === 'rebond') { // trampoline : la toupie repart plus vite qu'elle n'est arrivée
        const k = 1 + BORDS.trampolineGain * Math.max(0, 2 - q); // 8/12 : accélère déjà au Rebond de base, plus avec du Rebond (sans maximum)
        t.vx *= k; t.vz *= k;
        t.rotation *= 1 - BORDS.neutreRotation * q;
      } else if (terrain === 'collant') { // collant : la toupie s'englue ; le Rebond limite la perte de vitesse
        const kv = BORDS.collantVitesse + (1 - BORDS.collantVitesse) * 0.7 * Math.max(0, 1 - q);
        // 17/12 soir (Louis : « l'inverse du bord rebondissant : plus on arrive fort, plus c'est dur d'en sortir ») : la vitesse gardée
        // baisse avec la vitesse d'arrivée : × 1 / (1 + (v / v0)²), v0 = 40 % de la vitesse de lancer de la toupie. Au-delà de v0, arriver
        // plus vite fait REPARTIR moins vite. Ancien bord (perte fixe) : globalThis.__COLLANT_FIXE
        // 17/12 soir (Louis, B) : le Rebond retarde le collage (v0 × (2 − q) : ×1 au Rebond de base, ×1,6 à 30 points) ; ancien : __COLLANT_SANS_REBOND
        const v = Math.hypot(t.vx, t.vz), v0 = BORDS.collantRef * (s.vitesse || 1) * (globalThis.__COLLANT_SANS_REBOND ? 1 : Math.max(0.5, 2 - q)), kf = globalThis.__COLLANT_FIXE ? 1 : 1 / (1 + (v / v0) ** 2);
        t.vx *= kv * kf; t.vz *= kv * kf; t.rotation *= 1 - BORDS.collantRotation * q * (globalThis.__COLLANT_SANS_INERTIE ? 1 : (s.inertie ?? 1)); // 17/12 soir (Louis, A) : l'Inertie réduit la ROTATION perdue (pas la vitesse) ; ancien : __COLLANT_SANS_INERTIE
      } else if (reglesCombat()) { // 19/12 (règle 5) : rotation perdue FIXE = rotation de lancer × 2 % × q (stat Rebond) × Inertie ; vitesse × taux de rebond
        const kv = vitesseApresMur(1, s.vitesseBord); t.vx *= kv; t.vz *= kv;
        t.rotation -= rotationPerdueMur(t.rotationMax, COMBAT.TAUX_MUR * q, s.inertie ?? 1);
      } else { // bord ordinaire : vitesse gardée = Rebond
        t.vx *= s.vitesseBord; t.vz *= s.vitesseBord; // 8/12 : accélérer sur un bord normal demande énormément de Rebond
        t.rotation *= 1 - BORDS.neutreRotation * q;
      }
      if (s.laser) nouveauSegment(t); // laser : une ligne du point précédent (lanceur ou mur) jusqu'à ce mur
      if (s.amplification > 0) { // 27/12 : Amplification ; 27/12 soir : les charges se cumulent, une par vrai rebond (voir MARGE_AMPLI)
        if (uneCharge()) t.charge = 1; else if (!t.ampliBord) { t.charge = (t.charge | 0) + 1; t.ampliBord = true; }
      }
      cb.mur?.(t);
    };
    // Terrain rebondissant : plateau CARRÉ (côtés plats face aux lanceurs, même SURFACE que le rond depuis le 30/12 : PART_CARRE, config.js).
    // Dans un rond, une toupie qui va tout droit garde le même angle à chaque rebond et « orbite » sans jamais passer
    // au centre (24 % de duels sans contact en simulation) ; hexagone 7 %, losange 5 %, carré 2 %.
    let pres = false; // 19/12 (règle 5) : toupie encore contre un bord → un seul choc par contact
    let presAmpli = false; // 27/12 soir : toupie à moins de MARGE_AMPLI d'un bord → pas de nouvelle charge d'Amplification
    if (duel && terrain === 'rebond') {
      for (let k = 0; k < 4; k++) {
        const nx = Math.round(Math.cos((k * Math.PI) / 2)), nz = Math.round(Math.sin((k * Math.PI) / 2));
        const d = t.x * nx + t.z * nz, lim = ARENE_R * PART_CARRE - r;
        if (d > lim - 0.002) pres = true;
        if (d > lim - MARGE_AMPLI) presAmpli = true;
        if (d > lim) {
          t.x -= (d - lim) * nx; t.z -= (d - lim) * nz;
          const vn = t.vx * nx + t.vz * nz;
          if (vn > 0) { t.vx -= 2 * vn * nx; t.vz -= 2 * vn * nz; if (!reglesCombat() || !t.auMur) mur(); t.auMur = true; }
        }
      }
    }
    // Bord rond : on ramène la toupie dans le cercle et on la réfléchit sur la normale
    const dc = Math.hypot(t.x, t.z), lim = ARENE_R - r;
    if (dc > lim - 0.002 && !(duel && terrain === 'rebond')) pres = true;
    if (dc > lim - MARGE_AMPLI && !(duel && terrain === 'rebond')) presAmpli = true;
    if (dc > lim && !(duel && terrain === 'rebond')) {
      const nx = t.x / dc, nz = t.z / dc;
      t.x = nx * lim; t.z = nz * lim;
      const vn = t.vx * nx + t.vz * nz;
      if (vn > 0) { t.vx -= 2 * vn * nx; t.vz -= 2 * vn * nz; if (!reglesCombat() || !t.auMur) mur(); t.auMur = true; }
    }
    if (!pres) t.auMur = false;
    if (!presAmpli) t.ampliBord = false;

    // Arc électrique : la bobine se charge plus vite quand la toupie tourne vite ; chargée, elle frappe l'ennemi le plus proche à portée
    if (s.toile) { // Lance-toile : 1 toile tous les TOURS_TOILE tours (comme la bobine Tesla, la rotation fait la cadence)
      t.toileCharge = (t.toileCharge || 0) + (dt * t.rotation * frottement(t)) / TOURS_TOILE;
      if (t.toileCharge >= 1) { t.toileCharge = 0; lancerToile(t); }
    }
    if (s.arc) {
      if (globalThis.__toileMesures && Math.random() < 0.05) globalThis.__toileMesures.push(Math.hypot(t.vx, t.vz)); // (tests : vitesse pendant la charge)
      t.arcCharge = (t.arcCharge || 0) + (dt * t.rotation * frottement(t)) / TOURS_ECLAIR; // 1 éclair tous les 1800 tours (600 tours/s → 1 éclair / 3 s)
      if (t.arcCharge >= 1 && tirerArc(t, cb)) t.arcCharge = 0;
    }
    // Laser : un segment depuis le dernier point (au départ : le lanceur) tous les ~9 cm parcourus
    // (Laser : les lignes sont posées à chaque rebond sur un mur, voir mur())
    // Traînée de feu : une flamme tous les 3 cm parcourus
    if (s.feu) {
      t.flammeT += Math.hypot(t.vx, t.vz) * dt;
      if (t.flammeT > 0.03) { t.flammeT = 0; nouvelleFlamme(t.x, t.z, r * 0.9, s.feuDuree, FEU_AVANT() ? s.feu * DEGATS_BASE * s.lames : forceFeu(s, t.rotation), t); } // flammes plus larges (28/11) : les cafards lents y entrent
    }

    // Tourbillon : portée mesurée depuis le BORD de la toupie (une toupie large attire aussi) ; la marge au-delà du bord
    // est celle d'une toupie standard (rayon 4,6 cm) : une toupie large ne gagne pas de portée en plus
    const portee = s.tornadeRayon - RAYON_STANDARD;
    if (s.tornade) for (const c of cafards) {
      if (c.mort || c.chute > 0) continue;
      const dx = t.x - c.x, dz = t.z - c.z, d = Math.hypot(dx, dz);
      if (d - r < portee && d > 0.001) { const a = CHOC.tornadeCafard * s.tornade * ratio * dt; c.x += (dx / d) * a; c.z += (dz / d) * a; }
    }
    // En duel, il attire aussi la toupie adverse, comme une gravité : une ACCÉLÉRATION (elle garde son élan et sa trajectoire
    // se courbe), divisée par sa masse (une toupie légère est bien déviée, une lourde résiste), qui faiblit avec la distance
    if (s.tornade && duel) for (const o of toupies) {
      if (o.camp === t.camp || !enJeu(o)) continue;
      const dx = t.x - o.x, dz = t.z - o.z, d = Math.hypot(dx, dz), bord = d - r - o.s.rayon;
      if (bord < portee && d > 0.001) {
        const a = CHOC.tornadeToupie * s.tornade * ratio * (MASSE_BASE / o.s.masse) * (1 - Math.max(0, bord) / portee);
        o.vx += (dx / d) * a * dt; o.vz += (dz / d) * a * dt;
      }
    }

    // Chocs avec les cafards
    // Dégâts d'un impact sur un cafard = lames × élan RÉEL de la toupie (une toupie lancée fort frappe plus fort qu'une lente,
    // en absolu) × poids (une toupie lourde écrase mieux) × critique éventuel (dans frapperCafard)
    const vitesse = Math.hypot(t.vx, t.vz);
    // Élan : ×1 au minimum (toupie presque arrêtée), ×1,45 pour une toupie standard lancée à fond, jusqu'à ×2,1 très rapide
    // Force d'impact (30/11) : vitesse × poids ensemble : à l'arrêt ×1 quel que soit le poids ; standard lancée à fond ×1,45 ; lourde ET rapide : beaucoup plus
    const elan = elanCoup(vitesse, s.masse); // 1 + 0,45 × (vitesse ÷ 0,95) × (poids ÷ poids de base)
    // Rotation : une toupie qui tourne à fond frappe plus fort qu'une toupie qui s'essouffle (×0,6 → ×1)
    // (30/11) la vitesse de ROTATION ne change pas les dégâts : seule la force d impact (vitesse × poids) compte
    // 5/12 (Louis : les dégâts suivent la vitesse de ROTATION, comme contre les toupies) : × tr/min actuels ÷ ROTATION_CAFARD
    // (400 : une toupie de base vaut ×1,5 au lancer et ×0,4 près de sa chute, environ ×0,9 en moyenne, comme avant)
    const m = poidsCoup(s), poids = 1, tourne = Math.max(0, t.rotation) / ROTATION_CAFARD;
    // 27/12 (docs/IDEES-STATS.md) : Lames déployables. Portée du moment au-delà du bord (porteeLames) ; un coup de lame = un coup de contact
    // normal (même délai c.coup, même coût de rotation, mêmes dégâts), une fois par passage dans la portée, sans frein ni poussée.
    // Ancien jeu sans elles : globalThis.__SANS_LAMES_DEPLOYABLES = true
    const pl = porteeLames(t);
    const coupContact = c => {
      c.coup = 0.12;
        if (!(BLOCAGE_GOBELINS && s.blocage && Math.random() < s.blocage)) t.rotation -= CHOC.coutCafard * partRecue(s); /* 29/12 : contact bloqué, aucune rotation perdue */ /* 29/12 (Louis : aucune stat différente entre gobelins et toupies) : même Inertie qu'en duel */ // frapper coûte un peu de rotation, en tr/min absolus (moins avec l'Inertie)
        frapperCafard(t, c, reglesCombat() ? (degatsUniques() ? degats(COMBAT.K_CAFARD_ROTATION, vitesse, t.rotation, m, s.lames, ecartAttaque(s, vitesse, t.rotation, m)) /* 21/12 : formule unique */ : globalThis.__COUP_CAFARD_VITESSE ? degatsCoup(COMBAT.K_CAFARD, vitesse, m, s.lames) : degatsCafardRotation(COMBAT.K_CAFARD_ROTATION, t.rotation, t.rotationMax, m, s.lames)) /* 19/12 soir (Louis) : selon la ROTATION ; cadence : 1 coup par cafard toutes les 0,12 s au contact (c.coup) */ /* 19/12 (règle 4) : K × vitesse avant le choc × masse × lames (ni rotation, ni hasard ±10 %) */ : DEGATS_BASE * s.lames * elan * poids * tourne * (0.9 + Math.random() * 0.2), cb, false, false, prendreCharge(t));
      if (pl > 0) (t.lamesDans ||= new Set()).add(c); // ce passage dans la portée a déjà son coup
    };
    for (const c of cafards) {
      if (c.mort || c.chute > 0) continue;
      let dx = c.x - t.x, dz = c.z - t.z, d = Math.hypot(dx, dz); const min = r + c.r * 0.85;
      // 27/12 (Coup de pouce : toupies très rapides) : un pas où la toupie est passée À TRAVERS le gobelin sans finir sur lui compte comme
      // un contact : on la ramène au point de contact, le long de son trajet du pas. Ancien : globalThis.__SANS_ANTI_TRAVERSEE_GOBELINS = true
      if (d >= min + 0.004 && t.px0 != null && !SANS_ANTI_TRAVERSEE_GOBELINS) {
        const mx = t.x - t.px0, mz = t.z - t.pz0, L2 = mx * mx + mz * mz, px = c.x - t.px0, pz = c.z - t.pz0, B = px * mx + pz * mz, C = px * px + pz * pz - min * min, D = B * B - L2 * C;
        if (L2 > 0 && C > 0 && B > 0 && D > 0) { const s = (B - Math.sqrt(D)) / L2;
          if (s < 1) { const k = s + (1 - s) * 0.02; t.x = t.px0 + mx * k; t.z = t.pz0 + mz * k; dx = c.x - t.x; dz = c.z - t.z; d = Math.hypot(dx, dz); } }
      }
      if (pl > 0) { // Lames déployables : touché dans la portée (ou portée qui a croisé le gobelin pendant le pas : anti-traversée)
        const minL = min + pl, dans = d < minL + 0.004 || (t.px0 != null && !SANS_ANTI_TRAVERSEE_GOBELINS && passeA(t.px0, t.pz0, t.x, t.z, c.x, c.z, minL));
        if (!dans) t.lamesDans?.delete(c);
        else if (d >= min + 0.004 && c.coup <= 0 && !t.lamesDans?.has(c)) coupContact(c);
      }
      if (d >= min + 0.004) continue;
      if (pl > 0) (t.lamesDans ||= new Set()).add(c); // au contact du corps : même passage, pas de coup de lame en plus en ressortant
      if (c.coup <= 0) coupContact(c);
      if (d > 0 && d < min) { // on se sépare et on se repousse
        const nx = dx / d, nz = dz / d, chev = min - d, mc = 0.5 * c.masse;
        const fixe = c.t.fixe; // mannequin : c'est la toupie qui rebondit, entièrement
        t.x -= nx * chev * (fixe ? 1 : mc / (m + mc)); t.z -= nz * chev * (fixe ? 1 : mc / (m + mc));
        if (!fixe) { c.x += nx * chev * (m / (m + mc)); c.z += nz * chev * (m / (m + mc)); }
        const vn = t.vx * nx + t.vz * nz;
        if (vn > 0) { const k = 1.2 * vn * (1.6 / (m + 1.6)); t.vx -= k * nx; t.vz -= k * nz; }
        c.kx += nx * 0.12 * m; c.kz += nz * 0.12 * m; // 8/12 : le poids projette les cafards sans maximum
      }
    }

    // Toiles d'araignée : engluent la toupie (moins si elle est lourde)
    for (const w of toiles) {
      if (!w.camp && !PIEGES_AVANT()) { // 26/12 (Louis : « que ça ralentisse, mais pas […] que ça la stoppe net ») : un coup de frein à chaque ENTRÉE, plus rien tant qu'elle reste dedans
        const dedans = w.vie > 0 && !(w.attente > 0) && Math.hypot(t.x - w.x, t.z - w.z) <= w.r + r * 0.5;
        if (dedans && !w.tenues?.has(t)) { (w.tenues ||= new Set()).add(t); freiner(t, 1, CHOC.piegeFrein, CHOC.piegeRotation); } else if (!dedans) w.tenues?.delete(t);
        continue;
      }
      if (w.vie <= 0 || w.used || w.attente > 0 || w.camp === t.camp || Math.hypot(t.x - w.x, t.z - w.z) > w.r + r * 0.5) continue; // ses propres toiles : aucun effet ; 24/12 : un piège de gobelin n'agit qu'une fois ouvert (attente)
      // (3/12, Louis) la Traînée de feu ne détruit plus les toiles
      if (w.camp) { // toile LANCÉE (piège à usage unique) : freine d'un coup (déplacement seulement depuis le 30/12), puis se déchire
        if (TOILE_AVANT()) { const k = 1 - CHOC.toileFrein * w.force / (w.force + m); t.vx *= k; t.vz *= k; t.rotation -= t.rotationMax * CHOC.toileRotation * w.force; } // (3/12 : sans min ni max)
        else freiner(t, w.force, CHOC.toileFrein, CHOC.toileRotation);
        t.flash = 1; w.prise = { x: t.x, z: t.z }; relais('p', { x: w.x, z: w.z, tx: t.x, tz: t.z }); // elle se referme sur la toupie (animation)
        w.used = true; continue;
      }
      const f = 1, k = Math.exp((-6 * f * dt) / Math.max(0.5, m));
      t.vx *= k; t.vz *= k;
      t.rotation -= t.rotation * 0.12 * f * dt;
    }

    // Perte de vitesse (4/12, modèle « tours par minute ») : LINÉAIRE, s.perte × vitesse de DÉPART par seconde (Endurance et Inertie la baissent)
    if (usureActive) {
      t.age += dt;
      if (reglesCombat()) t.rotation = rotationApresUsure(t.rotation, t.rotationMax, s.perte, dt); // 19/12 (règle 2) : fixe, sur la rotation de lancer
      else t.rotation -= s.perte * t.rotationMax * dt;
    }
    // (3/12, Louis : « on ne nerfe pas les toupies ») plus de fatigue au-delà de 25 s : un lancer long est raccourci par l'ACCÉLÉRATION du temps (match.js), pas en abîmant la toupie
    if (sousSeuil(t)) { t.tombe = 0.001; cb.chute?.(t); }
  }

  // Les flammes brûlent les cafards qui marchent dedans
  for (let i = flammes.length - 1; i >= 0; i--) {
    const f = flammes[i];
    f.t += dt;
    f.mesh.material.opacity = 0.7 * (1 - f.t / f.duree);
    f.mesh.scale.setScalar(f.r * (1 + 0.3 * Math.sin(f.t * 20)));
    if (f.t > f.duree) { f.mesh.visible = false; flammes.splice(i, 1); continue; }
    if (!FEU_AVANT()) continue; // 26/12 : dégâts par passage, comptés juste après
    for (const c of cafards) {
      if (c.mort || c.chute > 0 || Math.hypot(c.x - f.x, c.z - f.z) > f.r + c.r * 0.5) continue;
      c.brule = (c.brule || 0) + f.force * dt;
      if (c.brule > PAQUET_FEU) { const b = c.brule; c.brule = 0; frapperCafard(f.toupie, c, b, cb, true); }
    }
    // …et les toupies ADVERSES qui passent dedans (duel) : elles perdent de la rotation tant qu'elles y sont.
    // Ses propres flammes ne brûlent jamais une toupie.
    for (const t of toupies) {
      if (!t.lancee || t.tombe || t.camp === f.toupie?.camp || Math.hypot(t.x - f.x, t.z - f.z) > f.r + t.s.rayon * 0.6) continue;
      t.rotation -= t.rotationMax * CHOC.feuToupie * f.force * dt;
      t.brulure = 0.3; // repère visuel (lueur orange)
    }
  }
  if (flammes.length && !FEU_AVANT()) {
    for (const c of cafards) {
      if (c.mort || c.chute > 0) continue;
      const n = passagesDeFeu(c.x, c.z, c.r * 0.5); if (!n) continue;
      c.brule = (c.brule || 0) + n * CHOC.feuRefGobelin * dt;
      if (c.brule > PAQUET_FEU) { const b = c.brule; c.brule = 0; frapperCafard(poseur, c, b, cb, true, true, 0, !CRIT_SEUL(), 'feu'); } // 28/12 : un tirage de critique par paquet
    }
    for (const t of toupies) {
      if (!t.lancee || t.tombe) continue;
      const n = passagesDeFeu(t.x, t.z, t.s.rayon * 0.6, t.camp); if (!n) continue;
      const perteFeu = t.rotationMax * CHOC.feuRefToupie * n * dt;
      t.rotation -= perteFeu;
      t.brulure = 0.3; // repère visuel (lueur orange)
      if (!CRIT_SEUL()) { // 28/12 : critique par paquet de 1 % de la rotation de départ (jamais par image) ; en moyenne × (1 + crit × (critMult − 1))
        t.feuCrit = (t.feuCrit || 0) + perteFeu; const paquet = PAQUET_FEU_DUEL * t.rotationMax;
        while (t.feuCrit >= paquet) { t.feuCrit -= paquet; if (tirerCrit(poseur)) { t.rotation -= paquet * (poseur.s.critMult - 1); critPouvoirFx.f?.(t.x, t.z, 'feu', t.camp); } }
      }
    }
  }
  majLaser(dt, cb);
  majPouvoirsFx(dt);
  // Garde-fou (2/12) : une toupie aux valeurs invalides (NaN) ne doit jamais bloquer la partie ; on note la cause pour la corriger
  for (const t of toupies) if (t.lancee && !(Number.isFinite(t.rotation) && Number.isFinite(t.x) && Number.isFinite(t.vx))) {
    if (!globalThis.__nanInfo) globalThis.__nanInfo = JSON.stringify({ camp: t.camp, rot: t.rotation, rotMax: t.rotationMax, x: t.x, vx: t.vx, s: Object.fromEntries(Object.entries(t.s).filter(([, v]) => typeof v === 'number' && !Number.isFinite(v))), equipe: t.equipe });
    t.rotation = Number.isFinite(t.rotation) ? t.rotation : 0; t.x = Number.isFinite(t.x) ? t.x : 0; t.z = Number.isFinite(t.z) ? t.z : 0; t.vx = Number.isFinite(t.vx) ? t.vx : 0; t.vz = Number.isFinite(t.vz) ? t.vz : 0;
  }
  for (let i = eclairs.length - 1; i >= 0; i--) {
    const e = eclairs[i];
    e.t += dt;
    e.l.material.opacity = 1 - e.t / 0.2;
    if (e.t > 0.2) { e.l.geometry.dispose(); e.l.material.dispose(); e.l.removeFromParent(); eclairs.splice(i, 1); }
  }

  // Chocs entre toupies (duels)
  for (let i = 0; i < toupies.length; i++) for (let j = i + 1; j < toupies.length; j++) {
    const a = toupies[i], b = toupies[j];
    if (!enJeu(a) || !enJeu(b) || a.fige || b.fige) continue;
    let dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); const min = a.s.rayon + b.s.rayon;
    // 27/12 (Coup de pouce : les élans s'additionnent) : une image où les deux toupies se sont croisées sans se toucher
    // (pas relatif plus grand que leurs deux rayons) compte comme un choc : on les ramène au point de contact, le long de leur vrai
    // trajet de l'image (rebond sur le bord compris). Ancien : __SANS_ANTI_TRAVERSEE
    if (d >= min && !globalThis.__SANS_ANTI_TRAVERSEE && a.px0 != null && b.px0 != null) { // 27/12 : sans l'anti-traversée (ancien) : globalThis.__SANS_ANTI_TRAVERSEE = true
      const ax = a.x - a.px0, az = a.z - a.pz0, bx = b.x - b.px0, bz = b.z - b.pz0;
      const rx = bx - ax, rz = bz - az, L2 = rx * rx + rz * rz;
      if (L2 > min * min) {
        const px = dx - rx, pz = dz - rz, B = px * rx + pz * rz, C = px * px + pz * pz - min * min, D = B * B - L2 * C;
        const s = C > 0 && B < 0 && D > 0 ? (-B - Math.sqrt(D)) / L2 : 2;
        if (s < 1) {
          const k = (1 - s) * 0.98; // juste après le contact, donc un léger chevauchement
          a.x -= ax * k; a.z -= az * k; b.x -= bx * k; b.z -= bz * k;
          dx = b.x - a.x; dz = b.z - a.z; d = Math.hypot(dx, dz);
        }
      }
    }
    if (a.camp !== b.camp && d > 0) { coupDeLame(a, b, dx, dz, d, cb); coupDeLame(b, a, -dx, -dz, d, cb); } // 27/12 : Lames déployables
    if (d >= min || d === 0) continue;
    const nx = dx / d, nz = dz / d, ma = a.s.masse, mb = b.s.masse, chev = min - d;
    a.x -= nx * chev * (mb / (ma + mb)); a.z -= nz * chev * (mb / (ma + mb));
    b.x += nx * chev * (ma / (ma + mb)); b.z += nz * chev * (ma / (ma + mb));
    // Vitesses d'approche AVANT le rebond (après, l'attaquant repart en arrière et sa charge ne compterait plus)
    const va0 = Math.hypot(a.vx, a.vz), vb0 = Math.hypot(b.vx, b.vz); // 19/12 (règle 4) : vitesses AVANT le choc
    const vrel = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz, vrelChoc = vrel;
    const approcheA = Math.max(0, a.vx * nx + a.vz * nz), approcheB = Math.max(0, -(b.vx * nx + b.vz * nz)); // part de chacune dans le rapprochement (avant le rebond)
    if (vrel < 0) {
      // Choc élastique entre adverses (CHOC.rebond = 1, 29/12) ; 0,85 entre ses propres toupies. La stat Rebond ne joue pas ici (bords seulement).
      const jj = -((1 + (a.camp !== b.camp ? CHOC.rebond : 0.85)) * vrel) / (1 / ma + 1 / mb);
      a.vx -= (jj / ma) * nx; a.vz -= (jj / ma) * nz;
      b.vx += (jj / mb) * nx; b.vz += (jj / mb) * nz;
    }
    if (a.camp === b.camp) continue; // ses propres toupies (Multi-lancer) se bousculent sans se blesser
    if (a.age - a.dernierChoc < CHOC.delai) continue;
    a.dernierChoc = a.age;
    // Les deux toupies tournent dans le même sens : au contact, elles se repoussent sur le côté (ça « grince »)
    const k = CHOC.poussee * Math.min(a.rotation / a.rotationMax, b.rotation / b.rotationMax);
    a.vx += -nz * k; a.vz += nx * k; b.vx -= -nz * k; b.vz -= nx * k;
    const contact = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 };
    // VITESSE D'IMPACT (3/12, Louis) : angle et direction comptent. On prend la vitesse de RAPPROCHEMENT des deux toupies le long
    // de la ligne qui relie leurs centres : face à face, les vitesses s'additionnent ; dans le même sens, elles se soustraient ;
    // un choc de biais n'en garde que la part qui pousse vers l'autre. S'y ajoute le frottement des rotations : les deux toupies
    // tournent dans le même sens, donc au point de contact leurs bords se croisent (plus elles tournent vite, plus ça frappe).
    const fermeture = vrelChoc < 0 ? -vrelChoc : 0; // (vrelChoc ≥ 0 : elles s'éloignent déjà, plus de poussée l'une vers l'autre)
    // 9/12 (Louis : les toupies rapides prenaient autant de dégâts qu'elles en donnaient, sans avoir le temps de mettre leur jeu en place) :
    // chaque toupie frappe surtout avec SA vitesse vers l'autre (celle qui fonce frappe fort et encaisse moins ; celle qui attend frappe
    // moins fort). Part propre CHOC.vitessePropre (0 = ancienne règle, rapprochement commun), même total pour deux toupies aussi rapides.
    const frot = CHOC.parRotation * (a.rotation + b.rotation) / (2 * ROTATION_REF), vp = CHOC.vitessePropre;
    const somme = approcheA + approcheB || 1, partA = vrelChoc < 0 ? approcheA / somme : 0.5;
    const vImpactA = fermeture * ((1 - vp) + vp * 2 * partA) + frot, vImpactB = fermeture * ((1 - vp) + vp * 2 * (1 - partA)) + frot;
    // Coup RÉCIPROQUE et simultané : chacune frappe avec ses tr/min d'AVANT le choc
    const wa = a.rotation, wb = b.rotation;
    // 27/12 : juste après son coup de lame sur l'autre, une toupie ne refrappe pas au choc de corps (l'autre riposte normalement)
    const la = a.age - (a.lameSur?.get(b) ?? -9) < CHOC.delai, lb = b.age - (b.lameSur?.get(a) ?? -9) < CHOC.delai;
    if (reglesCombat()) { // 19/12 (règle 4) : les deux coups sur l'état AVANT le choc (vitesses va0/vb0 ; la rotation ne compte plus), appliqués ensemble, puis la chute
      if (!la) frapperToupie(a, b, va0, wa, cb, contact); if (!lb) frapperToupie(b, a, vb0, wb, cb, contact);
      verifierChute(a, cb); verifierChute(b, cb);
    } else {
    if (!la) frapperToupie(a, b, vImpactA, wa, cb, contact);
    if (!lb) frapperToupie(b, a, vImpactB, wb, cb, contact);
    }
    a.flash = b.flash = 1;
  }

  // Affichage
  for (const t of toupies) majCharge(t, enJeu(t) ? t.charge | 0 : false); // 27/12 soir : nombre de charges (0 juste après un coup : éclat)
  for (const t of toupies) {
    if (!t.lancee || t.tombe || t.fige) continue;
    const ratio = Math.max(0, t.rotation / t.rotationMax);
    t.mesh.racine.position.set(t.x, 0, t.z);
    t.angle += (12 + 50 * ratio) * dt;
    t.mesh.rotor.rotation.y = t.angle;
    t.precession += (3 + 6 * (1 - ratio)) * dt;
    // 11/12 (Louis) : à bonne vitesse la toupie est stable (inertie) ; elle ne commence à pencher et à tourner en rond qu'à basse vitesse
    const scA = scRel(t), margeV = (ratio - scA) / (1 - scA), kP = Math.max(0, 1 - Math.max(0, margeV) / CHOC.penchSeuil);
    const penche = Math.min(0.5, (1 - scA) * 0.06 / scA) * kP * kP;
    t.mesh.inclinaison.rotation.set(Math.cos(t.precession) * penche, 0, Math.sin(t.precession) * penche);
    parcourirAnimees(t, o => { if (o.userData.gyro) o.rotation.z += dt * 9; if (o.userData.fixe) o.rotation.y = -t.mesh.rotor.rotation.y * 0.97; if (o.userData.balancier) o.rotation.z = Math.sin(t.age * 5) * 0.5; if (o.userData.ondule != null) o.rotation.x = Math.PI / 2 + Math.sin(t.age * 6 + o.userData.ondule) * 0.25; if (o.userData.bat) o.scale.setScalar(1 + 0.12 * Math.max(0, Math.sin(t.age * 7)) ** 8); if (o.material?.userData?.pulse) { const q = o.material.userData.pulse; o.material.emissiveIntensity = q.base * (0.65 + 0.35 * Math.sin(t.age * q.vit + o.id)); } }); // couronne à roulement, pendule, lueurs qui palpitent (braises, cristal, œil) // couronne à roulement : l'anneau extérieur reste presque immobile (il dérive à peine)
    // Flash d'impact : la toupie « gonfle » un instant
    t.flash = Math.max(0, (t.flash || 0) - dt * 7);
    // Traînée du skin : une particule tous les ~3 cm parcourus (rien quand la toupie est immobile)
    if (t.effet) {
      t.traineeT += Math.hypot(t.vx, t.vz) * dt + dt * 0.05;
      if (t.traineeT > 0.018) { t.traineeT = 0; trainee(t.x, t.z, t.effet, t.echelle); }
    }
    if (t.brulure > 0) { t.brulure -= dt; if (Math.random() < 0.5) trainee(t.x, t.z, BRAISES, t.echelle * 1.3); } // toupie qui brûle : elle fume des braises
    if (t.famSet) { const au = t.mesh.racine.children.find(o => o.userData.aura); if (au) { au.material.opacity = 0.3 + 0.2 * Math.sin(t.age * 4); au.rotation.z += dt; } }
    const g = 1 + 0.18 * t.flash;
    t.mesh.racine.scale.set(t.echelle * g, g * HAUTEUR_VUE, t.echelle * g);
    majLamesDeployees(t);
  }
  // Toupies figées (fin de duel) : rien ne leur retire plus de rotation (feu, laser, éclair, chocs…), elles ne bougent plus
  for (const t of toupies) if (t.fige && !t.tombe) { if (t.rotFige == null) t.rotFige = t.rotation; t.rotation = t.rotFige; t.vx = 0; t.vz = 0; }
}

// Une toupie en frappe une autre (4/12, modèle « tours par minute », Louis) : la cible perd
//   Δω (tr/min) = K × vitesse d'impact × (poids de l'attaquant ÷ 20 g) × Lames × (tr/min actuels de l'attaquant ÷ 600) × Inertie de la cible
// (s.inertie < 1 avec un bonus d'Inertie : c'est la seule défense ; le poids de la cible ne joue que sur la projection).
// vImpact : vitesse de rapprochement sur la ligne des centres (celle qui rattrape frappe avec la différence) + frottement des rotations.
// Ensuite : Critique (×2), Blocage (coup annulé), Multi-lancer (force partagée). Rien d'autre : aucun plafond, adoucissement ni renvoi.
// 27/12 (docs/IDEES-STATS.md) : Lames déployables visibles, faites en code (pas de modèle). 4 sabres plats sur un anneau porte-lames, chacun
// sur son pivot doré. Toupie arrêtée : couchés sur l'anneau, pointe au ras du bord, rien ne dépasse. En tournant, la force centrifuge les fait
// pivoter vers l'extérieur contre leur ressort ; s'ils sont plus longs que l'anneau, leurs segments (même arc de cercle, donc ils glissent l'un
// sous l'autre) coulissent ensuite, comme un cutter. La pointe arrive EXACTEMENT à la portée du moment (porteeLames). La toupie ne change pas.
// Formes et mécanisme : src/lamesFormes.js. L'allure suit la pièce qui porte la stat (canif, éventail, faux…), jamais la portée.
function creerLamesDeployees(mesh, s, equipe) {
  if (globalThis.__SANS_LAMES_DEPLOYABLES || !(s.deploie > 0)) return;
  const S = styleLames(equipe), R = s.rayon, max = ouvertureParfait(s), J = calculerLames(R, s.deploie, S, max), { rp, n } = J, N = S.n;
  mesh.racine.updateMatrixWorld(true);
  // Les lames rangées de la pièce (et les poids de sa base) laissent la place à celles qui bougent
  let logement = null;
  mesh.rotor.traverse(o => { if (o.userData.lamesRangees === S.id) logement = o; });
  logement?.traverse(o => { if (o.isMesh) o.visible = false; });
  // Hauteur : juste au-dessus de la couronne, dans la bande où les lames se rangent ; et le dessus de la toupie sous chaque pivot
  const angle = k => k / N * Math.PI * 2, locaux = Array(N).fill(0), px = locaux.map((_, k) => Math.cos(angle(k)) * rp), pz = locaux.map((_, k) => -Math.sin(angle(k)) * rp), d2 = ((S.bras?.r0 || 0.54) * R) ** 2, l2 = (0.2 * R) ** 2;
  let plan = 0.004;
  mesh.rotor.traverse(o => { // calcul à la main : des dizaines de milliers de sommets, à chaque toupie créée
    if (!o.isMesh || !o.visible) return;
    const p = o.geometry.attributes.position, e = o.matrixWorld.elements, brut = p.isInterleavedBufferAttribute || p.normalized ? null : p.array;
    for (let i = 0, n = p.count; i < n; i++) {
      const a = brut ? brut[3 * i] : p.getX(i), b = brut ? brut[3 * i + 1] : p.getY(i), c = brut ? brut[3 * i + 2] : p.getZ(i);
      const x = e[0] * a + e[4] * b + e[8] * c + e[12], z = e[2] * a + e[6] * b + e[10] * c + e[14];
      if (x * x + z * z < d2) continue;
      const y = e[1] * a + e[5] * b + e[9] * c + e[13];
      if (y > plan) plan = y;
      for (let k = 0; k < N; k++) if (y > locaux[k] && (x - px[k]) ** 2 + (z - pz[k]) ** 2 < l2) locaux[k] = y;
    }
  });
  const fente = S.fente && logement ? logement.getWorldPosition(new THREE.Vector3()).y : null; // couronne canif : les lames sortent de sa fente
  const y0 = fente != null ? fente - (n - 1) / 2 * J.pas : plan + 0.0012 + (S.plis ? 0.0008 : 0), acier = matiereLame(S), dore = new THREE.MeshStandardMaterial({ color: 0xe0a83a, metalness: 0.9, roughness: 0.3 });
  const groupe = new THREE.Group(), inst = [];
  for (let i = 0; i < n; i++) { // un appel de dessin par rang de segments
    const m = new THREE.InstancedMesh(geometrieLame(J, i), acier, N);
    m.frustumCulled = false; m.castShadow = true; m.userData.y = y0 + (n - 1 - i) * J.pas;
    groupe.add(m); inst.push(m);
  }
  const sommet = y0 + n * J.pas, fixes = [], tete = (x, z, y) => new THREE.CylinderGeometry(0.075 * R, 0.085 * R, 0.0012, 6).translate(x, y, z);
  if (fente == null) fixes.push(new THREE.RingGeometry(rp - 0.022 * R, rp + 0.022 * R, 48).rotateX(-Math.PI / 2).translate(0, plan + 0.0004, 0)); // anneau porte-lames
  for (let k = 0; k < N; k++) { // axe du pivot : de la toupie jusqu'au-dessus de la lame, puis sa tête à six pans (dans la fente : l'axe seul, la vis est sur la couronne)
    const x = px[k], z = pz[k], bas = fente != null ? fente - 0.0041 : Math.min(locaux[k] || plan, plan) - 0.001, h = (fente != null ? fente + 0.0041 : sommet + 0.0008) - bas;
    fixes.push(new THREE.CylinderGeometry(0.05 * R, 0.06 * R, h, 10).translate(x, bas + h / 2, z)); if (fente == null) fixes.push(tete(x, z, sommet + 0.0006));
  }
  const porte = new THREE.Mesh(mergeGeometries(fixes), dore); porte.castShadow = true; groupe.add(porte);
  let poids = null;
  if (S.bras) { // âme ou base : un bras par lame, de la pièce qui commande jusqu'au pivot
    const { r0, l, h, couleur } = S.bras, L = rp - r0 * R;
    const bras = new THREE.Mesh(mergeGeometries(px.map((_, k) => new THREE.BoxGeometry(L, h, l * R * 2).translate(r0 * R + L / 2, plan + 0.0004, 0).rotateY(angle(k)))), new THREE.MeshStandardMaterial({ color: couleur, metalness: 0.6, roughness: 0.35 }));
    bras.castShadow = true; groupe.add(bras);
    if (S.poids) { // masselottes : elles filent le long des bras avec la rotation
      poids = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.066 * R, 0.066 * R, 0.1 * R, 14).rotateZ(Math.PI / 2), dore, N); poids.frustumCulled = false; poids.castShadow = true; groupe.add(poids);
    }
  }
  const lames = Array.from({ length: N }, () => { const o = new THREE.Object3D(); groupe.add(o); return o; }); // repères : (0, 1, 0) = la pointe
  groupe.userData.lamesDeployees = { J, max, rayon: R, inst, lames, poids, plan };
  mesh.rotor.add(groupe); mesh.lamesDeployees = groupe;
}
const _mL = new THREE.Matrix4();
// ouverture : ouvertureLames (l'invité d'un duel en ligne reçoit celle de l'hôte)
export function majLamesDeployees(t, ouverture = ouvertureLames(t)) {
  const groupe = t.mesh?.lamesDeployees; if (!groupe) return;
  const sc = t.mesh.racine.scale; groupe.scale.set(1 / sc.x, 1 / sc.y, 1 / sc.z); // en mètres, quelle que soit l'échelle de la toupie
  // 27/12 (fluidité) : dessin arrondi au 0,1 mm, redessiné seulement quand il bouge (sinon 27 fois par image à 8 toupies) ; la portée en jeu reste porteeLames()
  const L = groupe.userData.lamesDeployees, cible = L.rayon + Math.round(Math.max(0, t.s.deploie * ouverture) * 1e4) / 1e4;
  if (L.cible === cible) return;
  L.cible = cible;
  ouvrirLames(L.J, cible, (j, i, m) => { m.elements[13] = L.inst[j].userData.y; L.inst[j].setMatrixAt(i, m); }, (i, x, z) => L.lames[i].position.set(x, L.inst[L.inst.length - 1].userData.y - 1, z));
  for (const m of L.inst) m.instanceMatrix.needsUpdate = true;
  if (L.poids) {
    const r = L.rayon * (0.47 + 0.2 * Math.max(0, Math.min(L.max, ouverture)) / L.max), N = L.J.S.n;
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; L.poids.setMatrixAt(i, _mL.makeRotationY(a).setPosition(Math.cos(a) * r, L.plan + 0.0004 + 0.066 * L.rayon * 0.6, -Math.sin(a) * r)); }
    L.poids.instanceMatrix.needsUpdate = true;
  }
}

// 27/12 (docs/IDEES-STATS.md) : coup des Lames déployables en duel. (dx, dz, d) : de att vers cible. La cible entre dans la portée des lames
// (ou la traverse pendant l'image : même anti-traversée que le corps) → UN coup normal de att (mêmes dégâts, critique, blocage, même délai
// CHOC.delai), sans rebond, sans poussée ni projection : rien à distance ne freine ni ne pousse. Au contact du corps, le choc normal s'en charge.
function coupDeLame(att, cible, dx, dz, d, cb) {
  const pl = porteeLames(att);
  if (!(pl > 0)) return;
  const min = att.s.rayon + cible.s.rayon, minL = min + pl;
  let dans = d < minL;
  if (!dans && !globalThis.__SANS_ANTI_TRAVERSEE && att.px0 != null && cible.px0 != null) {
    const rx = (cible.x - cible.px0) - (att.x - att.px0), rz = (cible.z - cible.pz0) - (att.z - att.pz0);
    dans = passeA(dx - rx, dz - rz, dx, dz, 0, 0, minL);
  }
  const vus = (att.lamesDans ||= new Set());
  if (!dans) { vus.delete(cible); return; }
  if (vus.has(cible)) return;
  if (d < min) { vus.add(cible); return; } // contact du corps : coup normal ailleurs
  if (att.age - att.dernierChoc < CHOC.delai || att.age - (att.derniereLame ?? -9) < CHOC.delai) return; // même cadence qu'un contact
  // 27/12 (correctif) : le coup de lame ne touche pas aux délais du choc de corps (sinon il bloquait la riposte de l'adversaire) ;
  // il est noté à part : le porteur ne refrappe pas CETTE cible au choc de corps qui suit, dans le délai
  const dc = cible.dernierChoc; vus.add(cible); att.derniereLame = att.age; (att.lameSur ||= new Map()).set(cible, att.age);
  const nx = dx / d, nz = dz / d;
  let v;
  if (reglesCombat()) v = Math.hypot(att.vx, att.vz); // comme un contact : la vitesse de l'attaquant avant le coup
  else { // ancienne règle : part de att dans le rapprochement + frottement des rotations
    const vrel = (cible.vx - att.vx) * nx + (cible.vz - att.vz) * nz, fermeture = vrel < 0 ? -vrel : 0, vp = CHOC.vitessePropre;
    const aA = Math.max(0, att.vx * nx + att.vz * nz), aB = Math.max(0, -(cible.vx * nx + cible.vz * nz)), part = vrel < 0 ? aA / (aA + aB || 1) : 0.5;
    v = fermeture * ((1 - vp) + vp * 2 * part) + CHOC.parRotation * (att.rotation + cible.rotation) / (2 * ROTATION_REF);
  }
  const contact = { x: att.x + nx * (att.s.rayon + pl), z: att.z + nz * (att.s.rayon + pl) };
  frapperToupie(att, cible, v, att.rotation, cb, contact, true); cible.dernierChoc = dc; cible.derniereLameRecue = cible.age;
  if (reglesCombat()) verifierChute(cible, cb);
  att.flash = cible.flash = 1;
}

function frapperToupie(att, cible, vImpact, wAtt, cb, contact, sansPoussee = false) {
  let perte = reglesCombat() ? rotationPerdueCoup(cible.rotationMax, degatsUniques() ? degats(COMBAT.K_TOUPIE, vImpact, wAtt, poidsCoup(att.s), att.s.lames, ecartAttaque(att.s, vImpact, wAtt, poidsCoup(att.s))) /* 21/12 : formule unique (wAtt = rotation de A avant le choc) */ : degatsCoup(COMBAT.K_TOUPIE, vImpact, att.s.masse / MASSE_BASE, att.s.lames), partRecue(cible.s)) // 19/12 (règle 4) : vImpact = vitesse de l'attaquant avant le choc
    : CHOC.K * vImpact * (att.s.masse / MASSE_BASE) * att.s.lames * (Math.max(0, wAtt) / ROTATION_REF) * cible.s.inertie;
  // Second souffle : chaque coup porté redonne de la rotation, ÷2 à chaque coup
  if (att.s.souffle) {
    const gain = att.s.souffle * att.rotationMax * 0.5 ** (att.souffleN || 0); // ÷2 à chaque coup porté
    att.souffleN = (att.souffleN || 0) + 1; att.rotation += gain; /* 8/12 : plus de maximum (Louis) — le souffle peut dépasser la rotation de départ */ att.souffleRendu += gain;
  }
  const crit = !!(att.s.crit && Math.random() < att.s.crit); // mêmes critiques que contre les cafards
  const bonus = prendreCharge(att); // 27/12 : Amplification (vidée même si le coup est bloqué) ; 27/12 soir : charges × s.amplification
  if (globalThis.__MULTIPLICATIONS_27_12) { if (crit || bonus) perte *= (crit ? att.s.critMult : 1) + bonus; } // ancien : % du coup
  else if (CRIT_SEUL()) { if (crit) perte *= att.s.critMult; if (bonus) perte += rotationPerdueCoup(cible.rotationMax, ampliDuel(bonus), partRecue(cible.s)); } // 27/12 : +X dégâts de duel, une seule fois, hors critique
  else { if (bonus) perte += rotationPerdueCoup(cible.rotationMax, ampliDuel(bonus), partRecue(cible.s)); if (crit) perte *= att.s.critMult; } // 28/12 : (coup + charges) × critique
  // Blocage : un % des coups reçus est ANNULÉ (ni dégâts, ni projection)
  if (cible.s.blocage && Math.random() < cible.s.blocage) { cb.choc?.(att, cible, 0, true, false, contact); return; }
  // Projection : plus le coup fait de dégâts, plus la cible est projetée ; son poids la retient
  if (CHOC.projection && perte > 0 && !sansPoussee) { // (coup de lame : pas de poussée à distance)
    const dx = cible.x - att.x, dz = cible.z - att.z, d = Math.hypot(dx, dz) || 1;
    const dv = (CHOC.projection * perte) / (cible.s.masse / MASSE_BASE); // (vitesse ajoutée en m/s, sans plafond)
    cible.vx += (dx / d) * dv; cible.vz += (dz / d) * dv;
  }
  const avant = cible.rotation;
  cible.rotation -= perte;
  cible.dernierChoc = cible.age; // 14/12 : pour savoir si une chute vient d'un coup (« coup fatal ») ou de l'usure
  if (reglesCombat() ? avant > seuilDe(cible) && cible.rotation <= seuilDe(cible) : avant >= cible.rotationMax * cible.s.seuilChute && cible.rotation < cible.rotationMax * cible.s.seuilChute) cb.coupFatal?.(att, cible, contact);
  cb.choc?.(att, cible, perte, false, crit, contact);
}

function animerChute(t, dt) {
  t.tombe += dt;
  const k = Math.min(1, t.tombe / 0.9); // chute plus longue : on la voit
  t.mesh.inclinaison.rotation.x = k * k * 1.45;
  t.mesh.racine.position.y = k * 0.01;
  t.vx *= 0.9; t.vz *= 0.9;
}

// 28/12 : accès des essais aux pouvoirs (tests/critique-partout.mjs) ; le jeu ne s'en sert pas
export const essaiCrit = { frapperCafard, tirerArc, lancerToile, frapperToupie, nouveauSegment, majLaser, nouvelleFlamme, lasers, flammes };
