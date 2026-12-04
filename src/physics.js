// Physique des toupies : déplacement, rebonds, chocs avec les cafards et entre toupies,
// et les pouvoirs repris du jeu 1 (critique, feu, second souffle, éclairs, tourbillon, agressivité).
import * as THREE from 'three';
import { scene } from './scene.js';
import { ARENE_R } from './config.js';
import { statsToupie, passifToupie, TOURS_ECLAIR, TOURS_TOILE, COEF } from './stats.js';
import { creerToupie, libererToupie } from './topMesh.js';
import { familleTrainee, familleSet, EFFETS } from './skins.js';
import { trainee } from './fx.js';
import { cafards, toiles, poserToile } from './bugs.js';
import { creerLaser, pulserLaser, casserLaser, eclairFx, jetToile, majPouvoirsFx, viderPouvoirsFx } from './pouvoirsFx.js';

export const toupies = [];
// Relais des effets visuels vers l'invité d'un duel entre humains (1/12) : match.js y branche l'envoi réseau
export const relaisFx = { f: null };
const relais = (k, d) => relaisFx.f?.(k, d);
let idLaser = 0;
const DEGATS_BASE = 2.6; // dégâts d'un coup avec des lames ×1

// Terrain de duel actif (null = bureau neutre). Contre les cafards, toujours neutre.
let terrain = null;
export function choisirTerrain(t) { terrain = t || null; }
// En duel, les toupies se cherchent un peu (pour qu'il y ait plusieurs contacts)
let duel = false;
export function modeDuel(oui) { duel = !!oui; }
// Réglages des chocs entre toupies : perte de rotation de la cible par contact, en part de sa rotation de départ.
// Visé : 6 à 12 contacts par duel, et l'arrêt d'une toupie après 8 à 20 s.
// Pertes en tr/min ABSOLUS (référence : 600 tr/min) : une toupie qui tourne plus vite (Puissance) encaisse plus de chocs.
// parVitesse porte sur la vitesse d'approche de l'ATTAQUANT : celui qui charge fait plus mal.
// Mesures visées : ~4-6 % de barre par choc, plus de la moitié de la chute due aux chocs, 10-15 contacts, 10-20 s.
// cuvette : en duel, l'arène est légèrement creusée (pente vers le centre, en m/s² par m) : les toupies qui ralentissent
// finissent par se retrouver au milieu, comme dans une vraie arène de toupies (la Cuve est la version très creusée).
// partRelative : 0 = pertes en tr/min absolus, 1 = en part de la rotation de la cible ; entre les deux, moyenne géométrique.
// deriveDuel : part de la « danse » aléatoire gardée en duel (moins de danse = la toupie ralentie finit au fond de l'arène).
// tornadeToupie : force du Tourbillon sur une toupie adverse de 20 g (accélération en m/s² par point de tourbillon).
// glissant : coup glissant, une toupie qui file vite (au-delà de 0,5 m/s) encaisse moins (contact bref).
// recul : frapper une toupie stable (Inertie, Équilibre) fait perdre de la rotation à l'attaquant (comme cogner un mur).
// glissementDuel : 0 = frottement en traînée (la vitesse fond d'une même part chaque seconde) ; 1 = vrai frottement de
// glissement (freinage constant : une toupie lancée 3× plus vite file 3× plus longtemps, ce qui donne sa valeur à l'Élan).
// frottementDuel : part du frottement au sol gardée en duel (arène lisse : les toupies gardent leur élan plus longtemps).
// approcheMax : vitesse d'approche (m/s) au-delà de laquelle une charge ne fait pas plus mal (évite les coups qui tuent d'un coup).
// masseDuel : exposant du rapport de masses sur les pertes (1 = plein effet) ; seuilMaxDuel : seuil de chute maximal en duel.
// inertieDuel : exposant de l'Inertie de la cible sur les pertes (1 = plein effet, 0,5 = effet adouci).
// usureTassee : 0 = usure de duel selon l'Endurance seule ; 1 = même usure pour tous (les malus d'Endurance comptent moins).
const RAYON_STANDARD = 0.046; // rayon d'une toupie standard (stats.js)
// Effet des bords par terrain (affiché tel quel dans l'atelier, onglet Terrain : une seule source de vérité)
const BRAISES = { couleurs: [0xff6a1a, 0xffb020, 0xff3d00], forme: 'braise', monte: 0.2 };
export const BORDS = { neutreVitesse: 0.6, trampolineGain: 0.05, collantVitesse: 0.15, collantRotation: 0.04, neutreRotation: 0.02 }; // neutreRotation 1,5 % → 3 % → 2 % (30/11, matrice des styles : 3 % écrasait les styles mobiles)
// 3/12 (Louis : « on se projette beaucoup trop », bords trampoline) : projection revenue à 0,008, choc au bord selon la vitesse DÉSACTIVÉ (murVitesse 0 : 2 % par contact, comme avant)
// 3/12 (jugé au CLASSEMENT, 3 × 300 parties) : murVref 0,6 → 1,3, projection 0,05, renvoi du blocage 0,5, Tesla contre les toupies 0,011 → 0,02
// 3/12 (triangle des styles, pistes 1 et 2 de Louis) : murVitesse 1,5, frictionRotation 0,8, projection 0,008 → 0,04, recul 0,02 → 0,04
// 3/12 (Louis : duels de 10 à 20 s) : parImpact 0,26 → 0,08, coupDoux 0,1 → 0,06, usure de base 12 → 8 %/s (stats.js COEF) : duels 7,8 → 13,8 s
// 3/12 (matrice des styles, balayage de 9 réglages) : recul 0,04 → 0,02, renvoiDefense 0,06 → 0,03, feuToupie 0,005 → 0,009, laserToupie 0,01 → 0,025
export const CHOC = { ref: 600, base: 0.01, parLames: 0.0375, parVitesse: 0.2, attraction: 0.1, parAgressivite: 0.3, rebondBoost: 1, rebondPlafond: 1, // bords rebondissants : 100 % de l'élan gardé, sans accélération (Louis 29/11)
 
  // Réglages calés au simulateur (tests/duels-sim.js, 27/11, 2e passe) : Élan 46 % (77 % sur terrain rebondissant), Puissance 69 %
  cuvette: 0, partRelative: 0.85, usureTassee: 0, /* 3/12 (Louis) : la toupie est IDENTIQUE contre les cafards et en duel — plus aucun réglage propre au duel */ deriveDuel: 1, inertieDuel: 0.8, masseDuel: 0.5, seuilMaxDuel: 1, approcheMax: Infinity, vitesseExpo: 0.5, blindage: 0, parImpact: 0.08, coupDoux: 0.06, /* plus aucun plafond (Louis 29/11) */ frottementDuel: 1, glissementDuel: 0, glissant: 0, /* coup glissant retiré (3/12, Louis) : l'angle d'impact le remplace */ parRotation: 0.15, recul: 0.04, tornadeToupie: 0.4, poussee: 0.12, delai: 0.2, rebond: 0.5, usureDuel: 1, enduranceChoc: 0.25, lamesSurplus: 0, lamesMult: 1, critDuel: 3, rebondStat: 0, elanEndurance: 0, percage: 5, percageExpo: 2.8, renvoi: 0, trainee: 0, fougue: 0.2, feuToupie: 0.009, souffleDuel: 1, coupMax: 0, glissantSeuil: 0.5, charge: 0, lourd: 0.3, renvoiDefense: 0.03, usurePoids: 0, usureLeger: 0, projection: 0.008, projectionMax: 1.2, toileFrein: 0.28, toileRotation: 0.013, laserToupie: 0.025, laserCout: 0, arcToupie: 0.02, masseRef: 1.72, vRefPouvoir: 0.244 /* poids moyen (÷ 20 g) des tireurs et vitesse moyenne pendant la charge : 24 800 éclairs, 311 000 relevés simulés */, arcPeriode: 3, laserLong: 2, murVitesse: 0, murVref: 1.3, frictionRotation: 0, blocageRenvoi: 0.5 }; // 3/12 (Louis) : PAS de triangle de styles — chaque style peut battre tous les autres s'il est bien joué ; la projection et le choc au bord servent à « pousser l'adversaire dans les bords »
// Matrice des 10 styles (30/11, 4000 duels) : recul 0,1, renvoi 0,06, Inertie ^0,8, Endurance 0,25, frein des lames 0,02, Tesla 0,018,
// Laser 0,017 → chaque style entre ~30 et ~55 % de victoires.
// (30/11, Louis) : le poids NE protège PAS des dégâts (blindage 0) : une toupie légère est seulement plus projetée (elle gagne de l'élan) ;
// l'Endurance protège aussi des coups (enduranceChoc 0,5, percée par les Lames).
// Combats épiques (29/11, avis de l'agent critique) : Inertie à plein effet (exposant 1), Lames ^0,5 (elles comptaient au carré),
// vitesse d'impact en racine au-delà de 1 m/s, blindage (une toupie lourde encaisse mieux), coups énormes adoucis en logarithme (coupDoux) :
// aucun plafond, mais on ne s'élimine plus d'un seul contact.
const ROTATION_REF = 600; // rotation d'une toupie standard (stats.js : tours) // coupMax / approcheMax / parVitesse : anti one-shot (28/11, cas lames + vitesse + terrain rebondissant) // feuToupie : rotation perdue par seconde dans les flammes adverses, par point de force du feu 
// Styles de jeu en duel (28/11, 2e version, comme en compétition : docs/DUELS-STYLES.md) : Attaque > Endurance > Défense > Attaque.
// renvoiDefense : frapper une toupie lourde/stable coûte de la rotation ; usurePoids : une toupie lourde s'use plus ; lourd : coups
// plus lourds quand la toupie tourne vite (Puissance). enduranceChoc et renvoi (1re version : l'Endurance protégeait) sont à 0.
// enduranceChoc : l'Endurance protège des coups ; percage : les lames percent cette protection ; renvoi : le choc absorbé revient
// sur l'attaquant ; lamesMult : les lames multiplient les dégâts ; trainee : les lames freinent (la toupie s'use seule) ;
// fougue : chasser l'adversaire (Agressivité) use la toupie ; elanEndurance : l'Élan use moins en duel ; critDuel : critiques ×2.

// Les toupies sont un peu étirées en hauteur pour être lisibles vues de haut (la hauteur ne compte pas dans la physique)
const HAUTEUR_VUE = 1.35;
export function creerToupieJeu(equipe, achats, camp, nivPieces = {}, { duel = false, skins = [] } = {}) {
  const s = statsToupie(equipe, achats, nivPieces);
  const mesh = creerToupie(equipe, nivPieces, skins); // chaque joueur montre SES skins
  const k = s.rayon / 0.042; // le diamètre se voit
  mesh.racine.scale.set(k, HAUTEUR_VUE, k);
  // Halo au sol de la couleur du camp (vert = toi, rouge = adversaire) : on repère sa toupie d'un coup d'œil.
  // Il épouse le vrai rayon de la toupie (sa zone de contact), donc il ne ment pas sur la taille.
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.043, 0.058, 40), new THREE.MeshBasicMaterial({
    color: camp === 'joueur' ? 0x3fff8a : 0xff5040, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.rotation.x = -Math.PI / 2; halo.position.y = 0.0015 / HAUTEUR_VUE; halo.userData.halo = true;
  mesh.racine.add(halo);
  // Skins mythiques (purement visuels) : traînée de la famille portée ; set complet (4 pièces, même famille) → aura au sol
  const famT = familleTrainee(equipe, skins), famS = familleSet(equipe, skins);
  if (famS) {
    const aura = new THREE.Mesh(new THREE.RingGeometry(0.062, 0.072, 48), new THREE.MeshBasicMaterial({
      color: EFFETS[famS].couleurs[1], transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    aura.rotation.x = -Math.PI / 2; aura.position.y = 0.001 / HAUTEUR_VUE; aura.userData.aura = true;
    mesh.racine.add(aura);
  }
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
  libererToupie(t.mesh);
  const i = toupies.indexOf(t);
  if (i >= 0) toupies.splice(i, 1);
}

export function viderToupies() {
  while (toupies.length) retirerToupie(toupies[0]);
  for (const f of flammes) f.mesh.visible = false;
  flammes.length = 0;
  while (lasers.length) retirerSegment(lasers[0], false);
  viderPouvoirsFx();
}

export function lancerToupie(t, x, z, dx, dz, puissance) {
  const n = Math.hypot(dx, dz) || 1;
  const v = t.s.vitesse * (puissance > 1 ? puissance : 0.35 + 0.65 * puissance); // lancer PARFAIT : +25 % de vitesse (Élan)
  Object.assign(t, {
    x, z, vx: (dx / n) * v, vz: (dz / n) * v,
    rotationMax: t.s.tours * (0.6 + 0.4 * Math.min(1, puissance)) * (puissance > 1 ? puissance : 1),
    age: 0, lancee: true, tombe: 0, errance: Math.atan2(dz, dx), erranceVit: 0, souffleRendu: 0, souffleN: 0, laserDe: { x, z }, laserD: 0,
  });
  t.rotation = t.rotationMax;
  t.mesh.racine.visible = true;
  t.mesh.racine.position.set(x, 0, z);
  t.mesh.inclinaison.rotation.set(0, 0, 0);
}

export const enJeu = t => t.lancee && !t.tombe;

// ---------------------------------------------------------------- Arc électrique (bobine Tesla)
// Éclair à distance sur l'ennemi le plus proche : toupie adverse (duel) ou cafard, puis quelques rebonds plafonnés entre cafards
// voisins (dégâts divisés par deux à chaque rebond). Sans cible à portée, la charge attend (aucun gaspillage, aucun tir dans le vide).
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
  const rayon = s.toileR * Math.min(2, Math.max(0.5, Math.sqrt(s.masse / 20 / CHOC.masseRef))); // racine : la SURFACE suit le poids // racine : la SURFACE suit le poids
  let x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d;
  const dc = Math.hypot(x, z), lim = ARENE_R - rayon; if (dc > lim) { x *= lim / dc; z *= lim / dc; }
  // Jet de soie : la toile vole jusqu'au point visé (0,3 s) et ne devient un piège qu'à l'arrivée
  jetToile(t, x, z, t.camp, 0.3, () => poserToile(x, z, rayon, s.toileDuree, t.camp, s.toile));
  relais('j', { dx: t.x, dz: t.z, x, z, r: rayon, vie: s.toileDuree, camp: t.camp });
}
// Rotation perdue au bord : au CARRÉ pour un bonus de Rebond (protège vite), LINÉAIRE pour un malus (sinon un malus explose la perte)
const facteurBord = r => { const q = (1 - r) / 0.4; return q <= 1 ? q * q : q; }; // (3/12 : sans plancher)
// Bobine Tesla et Lance-toile (Louis, 30/11) : chaque stat ne compte qu'UNE fois.
// · CADENCE (éclairs, toiles) = vitesse de ROTATION (tours) × FROTTEMENT (vitesse de DÉPLACEMENT) : voir frottement().
// · FORCE (dégâts de l'éclair, taille de la toile) = poids (une toupie lourde génère plus d'électricité / de soie) × Lames × Arc,
//   SANS les vitesses. ÷ CHOC.masseRef (poids moyen des tireurs, mesuré) : en moyenne, rien ne change.
const frottement = t => 0.5 + 0.5 * Math.min(3, Math.hypot(t.vx, t.vz) / CHOC.vRefPouvoir); // ×0,5 à l'arrêt, ×1 en moyenne, ×2 au plus
function forceElectrique(t) {
  const m = t.s.masse / 20;
  if (globalThis.__arcMesures) globalThis.__arcMesures.push(m);
  return (m / CHOC.masseRef) * (t.partage || 1);
}
function tirerArc(t, cb) {
  const s = t.s, portee = s.arcPortee;
  let cible = null, bd = portee;
  for (const o of toupies) if (o.lancee && !o.tombe && o.camp !== t.camp) { const d = Math.hypot(o.x - t.x, o.z - t.z); if (d < bd) { bd = d; cible = o; } }
  if (cible) { // duel : comme un coup de la toupie (ses lames comptent)
    dessinerEclair(t, cible);
    cible.rotation -= cible.rotationMax * CHOC.arcToupie * s.lames * s.arc * forceElectrique(t); cible.flash = 1;
    cb.eclair?.(cible); return true;
  }
  let c = null; bd = portee;
  for (const o of cafards) if (!o.mort && o.chute <= 0) { const d = Math.hypot(o.x - t.x, o.z - t.z); if (d < bd) { bd = d; c = o; } }
  if (!c) return false; // pas de cible à portée : la charge attend
  dessinerEclair(t, c);
  frapperCafard(t, c, DEGATS_BASE * s.lames * s.arc * forceElectrique(t), cb, true); // un coup de la toupie, sans propagation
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
    if (reste <= 0) { retirerSegment(s, false); continue; }
    if (s.t < 0.15) continue; // la ligne s'arme un instant après sa pose (la toupie qui la trace ne la casse pas)
    // La PREMIÈRE chose qui traverse la ligne la casse et prend les dégâts : un cafard, ou une toupie adverse
    let victime = cafards.find(c => !c.mort && c.chute <= 0 && distSeg(c, s.a, s.b) < c.r * 0.6);
    const longueur = Math.hypot(s.b.x - s.a.x, s.b.z - s.a.z) / (2 * ARENE_R) * CHOC.laserLong; // plus la ligne est longue, plus elle fait mal (une diagonale ≈ 2 coups)
    if (victime) { retirerSegment(s); frapperCafard(T, victime, DEGATS_BASE * T.s.lames * T.s.laser * longueur, cb, true); continue; }
    victime = toupies.find(o => o.lancee && !o.tombe && o.camp !== T.camp && distSeg(o, s.a, s.b) < o.s.rayon * 0.7);
    if (victime) { retirerSegment(s); victime.rotation -= victime.rotationMax * CHOC.laserToupie * T.s.laser * longueur; victime.brulure = 0.3; }
  }
}

// ---------------------------------------------------------------- Traînée de feu
const flammes = [];
const flammeGeo = new THREE.CircleGeometry(1, 12);
const reserveFlammes = [];
function nouvelleFlamme(x, z, r, duree, force, toupie) {
  let mesh = reserveFlammes.find(m => !m.visible);
  if (!mesh) {
    mesh = new THREE.Mesh(flammeGeo, new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
    mesh.rotation.x = -Math.PI / 2;
    scene.add(mesh);
    reserveFlammes.push(mesh);
  }
  mesh.visible = true;
  mesh.position.set(x, 0.0015, z);
  mesh.scale.setScalar(r);
  flammes.push({ x, z, r, t: 0, duree, force, toupie, mesh });
}

// ---------------------------------------------------------------- Éclairs (visuels)
const eclairs = [];
const eclairMat = new THREE.LineBasicMaterial({ color: 0xbfe8ff, transparent: true });
function dessinerEclair(a, b) {
  eclairFx(a, b); // vrai zigzag scintillant (pouvoirsFx.js)
  relais('e', { ax: a.x, az: a.z, bx: b.x, bz: b.z });
}

// ---------------------------------------------------------------- Coups sur les cafards
function frapperCafard(t, c, degats, cb, depuisEclair = false) {
  let crit = false;
  if (!depuisEclair && t.s.crit && Math.random() < t.s.crit) { degats *= t.s.critMult; crit = true; }
  if (t.partage) degats *= t.partage; // Multi-lancer : la force du lanceur se partage entre les toupies
  if (c.armure) degats = (degats * degats) / (degats + c.armure); // cafard blindé : l'armure absorbe surtout les petits coups (3/12 : sans plancher)
  c.vie -= degats; c.flash = 1;
  if (c.vie <= 0 && !c.mort) {
    c.mort = 0.001;
    if (t.s.souffle) { // Second souffle
      const gain = t.s.souffle * t.rotationMax * 0.5 ** (t.souffleN || 0); // dégressif : 1er cafard plein, puis ÷2 à chaque fois
      t.souffleN = (t.souffleN || 0) + 1; t.rotation = Math.min(t.rotationMax, t.rotation + gain); t.souffleRendu += gain;
    }
    cb.tue?.(c, t, crit);
  } else if (c.vie > 0) cb.touche?.(c, t, degats, crit);
  // Éclairs en chaîne
  if (!depuisEclair && t.s.eclair && Math.random() < t.s.eclair) {
    let de = c, deja = new Set([c]);
    for (let i = 0; i < t.s.eclairRebonds; i++) {
      let best = null, bd = 0.2;
      for (const o of cafards) if (!o.mort && o.chute <= 0 && !deja.has(o)) { const d = Math.hypot(o.x - de.x, o.z - de.z); if (d < bd) { bd = d; best = o; } }
      if (!best) break;
      dessinerEclair(de, best);
      deja.add(best);
      frapperCafard(t, best, degats * t.s.eclairDegats, cb, true);
      de = best;
    }
    cb.eclair?.(c);
  }
}

// cb : { touche(cafard, toupie, degats, crit), tue(cafard, toupie, crit), choc(a, b, perte, bloque), mur(toupie), chute(toupie), eclair(cafard) }
export function majToupies(dt, cb) {
  // En duel, l'usure ne commence que quand les DEUX camps ont lancé : l'ordre de lancer ne décide pas du duel
  const usureActive = !duel || new Set(toupies.filter(t => t.lancee).map(t => t.camp)).size > 1;
  for (const t of toupies) {
    if (!t.lancee) continue;
    if (t.tombe) { animerChute(t, dt); continue; }
    if (t.fige) continue; // fin de duel : image figée (Louis, 30/11) ; seule la perdante finit sa chute
    const s = t.s, ratio = t.rotation / t.rotationMax;

    // Dérive : la toupie « danse »
    t.erranceVit = Math.max(-2.5, Math.min(2.5, t.erranceVit + (Math.random() - 0.5) * 10 * dt));
    t.errance += t.erranceVit * dt;
    const danse = s.derive * ratio * (duel ? CHOC.deriveDuel : 1);
    let ax = Math.cos(t.errance) * danse, az = Math.sin(t.errance) * danse;

    // Agressivité contre les cafards : attirée par le cafard le plus proche. Toute toupie a un petit flair de base
    // pour les cafards (moins de temps morts dans un coin). En duel, c'est le bloc suivant (plafonné) qui s'applique.
    if (!duel) {
      let best = null, bd = 0.5;
      for (const c of cafards) if (!c.mort && c.chute <= 0) { const d = Math.hypot(c.x - t.x, c.z - t.z); if (d < bd) { bd = d; best = c; } }
      for (const o of toupies) if (o.camp !== t.camp && enJeu(o)) { const d = Math.hypot(o.x - t.x, o.z - t.z); if (d < bd) { bd = d; best = o; } }
      const att = s.attraction + (duel ? 0 : 0.06);
      if (best) { ax += ((best.x - t.x) / bd) * att * ratio; az += ((best.z - t.z) / bd) * att * ratio; }
    }
    // Duel : attraction vers la toupie adverse la plus proche, SEULEMENT si la toupie a de l'Agressivité
    // (sans Agressivité, elle part tout droit et suit son élan : les toupies d'élan ne sont plus désavantagées)
    if (duel && s.attraction > 0) {
      let best = null, bd = 9;
      for (const o of toupies) if (o.camp !== t.camp && enJeu(o)) { const d = Math.hypot(o.x - t.x, o.z - t.z); if (d < bd) { bd = d; best = o; } }
      if (best && bd > 0.001) { const att = Math.min(CHOC.attraction, s.attraction * CHOC.parAgressivite); ax += ((best.x - t.x) / bd) * att * ratio; az += ((best.z - t.z) / bd) * att * ratio; }
    }
    // Terrain « cuve » : le plateau est creusé, les toupies glissent vers le centre ; en duel, l'arène l'est un peu partout
    if (terrain === 'cuve') { ax -= t.x * 1.1; az -= t.z * 1.1; }
    else if (duel && CHOC.cuvette) { ax -= t.x * CHOC.cuvette; az -= t.z * CHOC.cuvette; }
    t.vx += ax * dt; t.vz += az * dt;
    const frot = s.frottement * (duel ? CHOC.frottementDuel : 1), g = duel ? CHOC.glissementDuel : 0;
    const fr = Math.exp(-frot * (1 - g) * dt);
    t.vx *= fr; t.vz *= fr;
    if (g) { // part « glissement » : freinage constant (référence : 0,5 m/s, la vitesse d'une toupie standard en cours de duel)
      const v = Math.hypot(t.vx, t.vz), k = v > 1e-6 ? Math.max(0, v - frot * g * 0.5 * dt) / v : 0;
      t.vx *= k; t.vz *= k;
    }
    t.x += t.vx * dt; t.z += t.vz * dt;

    // Rebonds sur les bords (Rebond ; en duel, le terrain peut changer les bords)
    const r = s.rayon;
    // Stat Rebond (30/11, Louis) : elle CONSERVE LA ROTATION au contact des bords, sur tous les terrains.
    // q = 1 avec un Rebond de base (60 %), vers 0 quand le Rebond approche 100 %.
    const q = Math.min(1, Math.max(0, (1 - s.rebond) / 0.4));
    const mur = () => {
      // Choc au bord (3/12) : il coûte d'autant plus de rotation que la toupie y arrive VITE
      // (×(vitesse ÷ murVref)^murVitesse ; en exponentielle : sans plafond, jamais sous 0). Pousser fort l'adversaire dans un bord (collant, normal…) lui fait vraiment mal.
      const forceMur = CHOC.murVitesse ? (Math.hypot(t.vx, t.vz) / CHOC.murVref) ** CHOC.murVitesse : 1;
      if (terrain === 'rebond') { // bords rebondissants : AUCUNE perte (vitesse de déplacement et rotation gardées à 100 %), mais pas d'accélération
        // (avec rebondBoost 1, k = 1 : la vitesse ne change pas au rebond).
        // Stat Rebond (30/11) : léger GAIN de vitesse au rebond (jusqu'à +5 % par bande), jamais au-delà de la vitesse de lancer de la toupie
        const v = Math.max(Math.hypot(t.vx, t.vz), 1e-6), cible = v * CHOC.rebondBoost * (1 + BORDS.trampolineGain * (1 - q) * (s.vitesse / Math.max(v, s.vitesse)) ** 2); // 3/12 (Louis : taper les trampolines pour s'accélérer) : plus de plafond à la vitesse de lancer — le gain diminue en douceur quand on va déjà plus vite
        const k = Math.max(1, cible / v);
        t.vx *= k; t.vz *= k;
        t.rotation *= Math.exp(-BORDS.neutreRotation * facteurBord(s.rebond) * forceMur); // trampoline : garde l'ÉLAN, pas la rotation (la stat Rebond la protège)
      } else if (terrain === 'collant') { // bords collants : la toupie s'englue ; un bon Rebond limite la perte (jusqu'à moitié moins de vitesse perdue)
        const kv = BORDS.collantVitesse + (1 - BORDS.collantVitesse) * 0.7 * (1 - q); // 15 % gardée → jusqu'à 75 % avec beaucoup de Rebond
        t.vx *= kv; t.vz *= kv; t.rotation *= Math.exp(-BORDS.collantRotation * Math.max(0.15, q) * forceMur);
      } else { // bord ordinaire : un rebond élastique (stat Rebond) coûte moins de rotation qu'un choc mou
        t.vx *= s.rebond; t.vz *= s.rebond; // vitesse de déplacement gardée = stat Rebond (60 % de base → vers 100 %), en plus de la rotation (Louis, 30/11)
        t.rotation *= Math.exp(-BORDS.neutreRotation * facteurBord(s.rebond) * forceMur); // (au carré, 30/11 : le Rebond protège vite)
      }
      if (s.laser) nouveauSegment(t); // laser : une ligne du point précédent (lanceur ou mur) jusqu'à ce mur
      cb.mur?.(t);
    };
    // Terrain rebondissant : plateau CARRÉ (côtés plats face aux lanceurs, même distance au rail que le rond).
    // Dans un rond, une toupie qui va tout droit garde le même angle à chaque rebond et « orbite » sans jamais passer
    // au centre (24 % de duels sans contact en simulation) ; hexagone 7 %, losange 5 %, carré 2 %.
    if (duel && terrain === 'rebond') {
      for (let k = 0; k < 4; k++) {
        const nx = Math.round(Math.cos((k * Math.PI) / 2)), nz = Math.round(Math.sin((k * Math.PI) / 2));
        const d = t.x * nx + t.z * nz, lim = ARENE_R - r;
        if (d > lim) {
          t.x -= (d - lim) * nx; t.z -= (d - lim) * nz;
          const vn = t.vx * nx + t.vz * nz;
          if (vn > 0) { t.vx -= 2 * vn * nx; t.vz -= 2 * vn * nz; mur(); }
        }
      }
    }
    // Bord rond : on ramène la toupie dans le cercle et on la réfléchit sur la normale
    const dc = Math.hypot(t.x, t.z), lim = ARENE_R - r;
    if (dc > lim && !(duel && terrain === 'rebond')) {
      const nx = t.x / dc, nz = t.z / dc;
      t.x = nx * lim; t.z = nz * lim;
      const vn = t.vx * nx + t.vz * nz;
      if (vn > 0) { t.vx -= 2 * vn * nx; t.vz -= 2 * vn * nz; mur(); }
    }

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
      if (t.flammeT > 0.03) { t.flammeT = 0; nouvelleFlamme(t.x, t.z, r * 0.9, s.feuDuree, s.feu * DEGATS_BASE * s.lames, t); } // flammes plus larges (28/11) : les cafards lents y entrent
    }

    // Tourbillon : portée mesurée depuis le BORD de la toupie (une toupie large attire aussi) ; la marge au-delà du bord
    // est celle d'une toupie standard (rayon 4,6 cm) : une toupie large ne gagne pas de portée en plus
    const portee = s.tornadeRayon - RAYON_STANDARD;
    if (s.tornade) for (const c of cafards) {
      if (c.mort || c.chute > 0) continue;
      const dx = t.x - c.x, dz = t.z - c.z, d = Math.hypot(dx, dz);
      if (d - r < portee && d > 0.001) { c.x += (dx / d) * s.tornade * ratio * dt; c.z += (dz / d) * s.tornade * ratio * dt; }
    }
    // En duel, il attire aussi la toupie adverse, comme une gravité : une ACCÉLÉRATION (elle garde son élan et sa trajectoire
    // se courbe), divisée par sa masse (une toupie légère est bien déviée, une lourde résiste), qui faiblit avec la distance
    if (s.tornade && duel) for (const o of toupies) {
      if (o.camp === t.camp || !enJeu(o)) continue;
      const dx = t.x - o.x, dz = t.z - o.z, d = Math.hypot(dx, dz), bord = d - r - o.s.rayon;
      if (bord < portee && d > 0.001) {
        const a = CHOC.tornadeToupie * s.tornade * ratio * (20 / o.s.masse) * (1 - Math.max(0, bord) / portee);
        o.vx += (dx / d) * a * dt; o.vz += (dz / d) * a * dt;
      }
    }

    // Chocs avec les cafards
    // Dégâts d'un impact sur un cafard = lames × élan RÉEL de la toupie (une toupie lancée fort frappe plus fort qu'une lente,
    // en absolu) × poids (une toupie lourde écrase mieux) × critique éventuel (dans frapperCafard)
    const vitesse = Math.hypot(t.vx, t.vz);
    // Élan : ×1 au minimum (toupie presque arrêtée), ×1,45 pour une toupie standard lancée à fond, jusqu'à ×2,1 très rapide
    // Force d'impact (30/11) : vitesse × poids ensemble : à l'arrêt ×1 quel que soit le poids ; standard lancée à fond ×1,45 ; lourde ET rapide : beaucoup plus
    const elan = 1 + 0.45 * (vitesse / 0.95) * (s.masse / 20);
    // Rotation : une toupie qui tourne à fond frappe plus fort qu'une toupie qui s'essouffle (×0,6 → ×1)
    // (30/11) la vitesse de ROTATION ne change pas les dégâts : seule la force d impact (vitesse × poids) compte
    const m = s.masse / 20, poids = 1, tourne = 1; // (30/11) le poids est dans la force d'impact ; la vitesse de rotation ne change pas les dégâts
    for (const c of cafards) {
      if (c.mort || c.chute > 0) continue;
      const dx = c.x - t.x, dz = c.z - t.z, d = Math.hypot(dx, dz), min = r + c.r * 0.85;
      if (d >= min + 0.004) continue;
      if (c.coup <= 0) {
        c.coup = 0.12;
        t.rotation -= CHOC.ref * 0.012 * s.inertie; // frapper coûte un peu de rotation, en tr/min absolus (moins avec l'Inertie)
        frapperCafard(t, c, DEGATS_BASE * s.lames * elan * poids * tourne * (0.9 + Math.random() * 0.2), cb);
      }
      if (d > 0 && d < min) { // on se sépare et on se repousse
        const nx = dx / d, nz = dz / d, chev = min - d, mc = 0.5 * c.masse;
        const fixe = c.t.fixe; // mannequin : c'est la toupie qui rebondit, entièrement
        t.x -= nx * chev * (fixe ? 1 : mc / (m + mc)); t.z -= nz * chev * (fixe ? 1 : mc / (m + mc));
        if (!fixe) { c.x += nx * chev * (m / (m + mc)); c.z += nz * chev * (m / (m + mc)); }
        const vn = t.vx * nx + t.vz * nz;
        if (vn > 0) { const k = 1.2 * vn * (1.6 / (m + 1.6)); t.vx -= k * nx; t.vz -= k * nz; }
        c.kx += nx * 0.12 * Math.min(2, m); c.kz += nz * 0.12 * Math.min(2, m);
      }
    }

    // Toiles d'araignée : engluent la toupie (moins si elle est lourde)
    for (const w of toiles) {
      if (w.vie <= 0 || w.used || w.camp === t.camp || Math.hypot(t.x - w.x, t.z - w.z) > w.r + r * 0.5) continue; // ses propres toiles : aucun effet
      // (3/12, Louis) la Traînée de feu ne détruit plus les toiles
      if (w.camp) { // toile LANCÉE (piège à usage unique) : freine d'un coup, coûte un peu de rotation, puis se déchire
        const k = 1 - CHOC.toileFrein * w.force / (w.force + m); // (3/12 : sans min ni max)
        t.vx *= k; t.vz *= k; t.rotation -= t.rotationMax * CHOC.toileRotation * w.force; t.flash = 1; w.prise = { x: t.x, z: t.z }; relais('p', { x: w.x, z: w.z, tx: t.x, tz: t.z }); // elle se referme sur la toupie (animation)
        w.used = true; continue;
      }
      const f = 1, k = Math.exp((-6 * f * dt) / Math.max(0.5, m));
      t.vx *= k; t.vz *= k;
      t.rotation -= t.rotation * 0.12 * f * dt;
    }

    // Usure de la rotation (Endurance) ; plus de fatigue (3/12)
    if (usureActive) {
      t.age += dt;
      const usure = duel && CHOC.usureTassee ? 0.12 ** CHOC.usureTassee * s.usure ** (1 - CHOC.usureTassee) : s.usure;
      const parElan = duel && CHOC.elanEndurance ? 1 + CHOC.elanEndurance * 0.15 * (s.elanNiv || 0) : 1; // Élan : moins d'usure en duel
      const trainee = duel ? (1 + CHOC.trainee * Math.max(0, s.lames - 1)) * (1 + CHOC.fougue * (s.attraction || 0)) : 1; // les lames freinent dans l'air : la toupie s'use seule
      const lourdeur = duel && (CHOC.usurePoids || CHOC.usureLeger) ? (s.masse / 20) ** (s.masse > 20 ? CHOC.usurePoids : CHOC.usureLeger) : 1; // Louis 29/11 : le poids N'INFLUE PAS sur le ralentissement (plus lourde = plus de frottement, mais plus d'inertie : ça s'égalise) → 0
      // Triangle (3/12, Louis, piste 2) : une pointe qui ACCROCHE le plateau (malus de Glisse) freine aussi la rotation ;
      // une pointe fine qui glisse l'use moins : ×(frottement ÷ frottement de base)^frictionRotation. L'endurance bat la défense.
      // 3/12 (Louis) : DÉSACTIVÉ (frictionRotation 0) — la Glisse ne doit pas influer sur l'endurance
      const accroche = CHOC.frictionRotation ? (s.frottement / 0.32) ** CHOC.frictionRotation : 1;
      t.rotation -= t.rotation * usure * (duel ? CHOC.usureDuel : 1) * trainee * lourdeur * accroche / parElan * dt;
    }
    // (3/12, Louis : « on ne nerfe pas les toupies ») plus de fatigue au-delà de 25 s : un lancer long est raccourci par l'ACCÉLÉRATION du temps (match.js), pas en abîmant la toupie
    if (t.rotation < t.rotationMax * s.seuilChute) { t.tombe = 0.001; cb.chute?.(t); }
  }

  // Les flammes brûlent les cafards qui marchent dedans
  for (let i = flammes.length - 1; i >= 0; i--) {
    const f = flammes[i];
    f.t += dt;
    f.mesh.material.opacity = 0.7 * (1 - f.t / f.duree);
    f.mesh.scale.setScalar(f.r * (1 + 0.3 * Math.sin(f.t * 20)));
    if (f.t > f.duree) { f.mesh.visible = false; flammes.splice(i, 1); continue; }
    for (const c of cafards) {
      if (c.mort || c.chute > 0 || Math.hypot(c.x - f.x, c.z - f.z) > f.r + c.r * 0.5) continue;
      c.brule = (c.brule || 0) + f.force * dt;
      if (c.brule > 0.5) { const b = c.brule; c.brule = 0; frapperCafard(f.toupie, c, b, cb, true); }
    }
    // …et les toupies ADVERSES qui passent dedans (duel) : elles perdent de la rotation tant qu'elles y sont.
    // L'Endurance protège un peu (comme pour les chocs) ; ses propres flammes ne brûlent jamais une toupie.
    for (const t of toupies) {
      if (!t.lancee || t.tombe || t.camp === f.toupie?.camp || Math.hypot(t.x - f.x, t.z - f.z) > f.r + t.s.rayon * 0.6) continue;
      const garde = CHOC.enduranceChoc ? (t.s.usure / COEF.usure) ** (CHOC.enduranceChoc * 0.5) : 1;
      t.rotation -= t.rotationMax * CHOC.feuToupie * f.force * garde * dt;
      t.brulure = 0.3; // repère visuel (lueur orange)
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
    const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), min = a.s.rayon + b.s.rayon;
    if (d >= min || d === 0) continue;
    const nx = dx / d, nz = dz / d, ma = a.s.masse, mb = b.s.masse, chev = min - d;
    a.x -= nx * chev * (mb / (ma + mb)); a.z -= nz * chev * (mb / (ma + mb));
    b.x += nx * chev * (ma / (ma + mb)); b.z += nz * chev * (ma / (ma + mb));
    // Vitesses d'approche AVANT le rebond (après, l'attaquant repart en arrière et sa charge ne compterait plus)
    const vrel = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz, vrelChoc = vrel;
    if (vrel < 0) {
      // En duel, rebond amorti : les toupies restent proches et se percutent plusieurs fois
      // Duel : la stat Rebond rend aussi le choc entre toupies plus élastique (une toupie « rebondissante » ressort et revient frapper)
      const eDuel = Math.min(0.95, CHOC.rebond * (1 + CHOC.rebondStat * ((a.s.rebond + b.s.rebond) / 2 - 0.6) / 0.4));
      const jj = -((1 + (duel && a.camp !== b.camp ? eDuel : 0.85)) * vrel) / (1 / ma + 1 / mb);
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
    const vImpact = fermeture + CHOC.parRotation * (a.rotation + b.rotation) / (2 * CHOC.ref);
    frapperToupie(a, b, vImpact, cb, contact);
    frapperToupie(b, a, vImpact, cb, contact);
    a.flash = b.flash = 1;
  }

  // Affichage
  for (const t of toupies) {
    if (!t.lancee || t.tombe || t.fige) continue;
    const ratio = Math.max(0, t.rotation / t.rotationMax);
    t.mesh.racine.position.set(t.x, 0, t.z);
    t.angle += (12 + 50 * ratio) * dt;
    t.mesh.rotor.rotation.y = t.angle;
    t.precession += (3 + 6 * (1 - ratio)) * dt;
    const penche = Math.min(0.5, (1 - ratio) * 0.06 / t.s.seuilChute);
    t.mesh.inclinaison.rotation.set(Math.cos(t.precession) * penche, 0, Math.sin(t.precession) * penche);
    t.mesh.rotor.traverse(o => { if (o.userData.gyro) o.rotation.z += dt * 9; if (o.userData.fixe) o.rotation.y = -t.mesh.rotor.rotation.y * 0.97; if (o.userData.balancier) o.rotation.z = Math.sin(t.age * 5) * 0.5; if (o.userData.ondule != null) o.rotation.x = Math.PI / 2 + Math.sin(t.age * 6 + o.userData.ondule) * 0.25; if (o.userData.bat) o.scale.setScalar(1 + 0.12 * Math.max(0, Math.sin(t.age * 7)) ** 8); if (o.material?.userData?.pulse) { const q = o.material.userData.pulse; o.material.emissiveIntensity = q.base * (0.65 + 0.35 * Math.sin(t.age * q.vit + o.id)); } }); // couronne à roulement, pendule, lueurs qui palpitent (braises, cristal, œil) // couronne à roulement : l'anneau extérieur reste presque immobile (il dérive à peine)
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
  }
  // Toupies figées (fin de duel) : rien ne leur retire plus de rotation (feu, laser, éclair, chocs…), elles ne bougent plus
  for (const t of toupies) if (t.fige && !t.tombe) { if (t.rotFige == null) t.rotFige = t.rotation; t.rotation = t.rotFige; t.vx = 0; t.vz = 0; }
}

// Une toupie en frappe une autre : la cible perd de la rotation (moins avec l'Inertie, plus si l'attaquant est lourd)
// approche : vitesse à laquelle l'attaquant fonce sur la cible (m/s)
function frapperToupie(att, cible, approche, cb, contact) {
  const ref = CHOC.ref ** (1 - CHOC.partRelative) * cible.rotationMax ** CHOC.partRelative;
  // DÉGÂTS (Louis, 30/11) : la FORCE D'IMPACT = (vitesse de déplacement × poids), puis × Lames × le reste. Une toupie lourde mais
  // lente ne fait pas plus mal qu'une légère lente ; une toupie à l'arrêt ne tire aucun avantage de son poids ; la vitesse de
  // ROTATION n'augmente pas les dégâts. Vitesse d'approche en m/s (en racine au-delà de 1 m/s, sans limite), poids ÷ 20 g.
  const vitesseImpact = approche <= 1 ? approche : approche ** CHOC.vitesseExpo;
  const forceImpact = vitesseImpact * (att.s.masse / 20);
  let perte = ref * (CHOC.base + CHOC.parImpact * forceImpact); // (Inertie et Endurance de la cible : appliquées sur le coup RÉEL, plus bas)
  if (CHOC.lamesMult) perte *= att.s.lames ** CHOC.lamesMult; // Lames : chaque niveau multiplie les dégâts infligés
  if (att.partage) perte *= att.partage; // Multi-lancer : chaque toupie frappe moins fort (la force du lanceur se partage)
  // Blindage (29/11) : une toupie lourde encaisse mieux (la lame mord moins dans un corps épais) : ×(20 g / masse de la cible)^blindage
  if (CHOC.blindage) perte *= (20 / cible.s.masse) ** CHOC.blindage;
  // Endurance : une toupie endurante encaisse aussi mieux les coups (un malus d'Endurance, lui, ne fait qu'user la toupie plus vite)
  let defenseCible = cible.s.inertie ** CHOC.inertieDuel; // Inertie de la cible
  if (CHOC.enduranceChoc) {
    // (3/12, Louis : AUCUN min ni max dans les dégâts) un malus d'Endurance fait aussi encaisser PLUS ; les Lames percent en douceur
    // Lames : des lames AFFÛTÉES percent la protection d'une cible endurante et creusent la faiblesse d'une cible fragile ;
    // des lames ÉMOUSSÉES font l'inverse (3/12 : avant, un malus de Lames multipliait l'exposant — jusqu'à ×20 000 de dégâts
    // sur une cible au malus d'Endurance, des toupies à −80 000 % : la toupie la plus émoussée était la plus meurtrière)
    const u = cible.s.usure / COEF.usure, garde = u ** (CHOC.enduranceChoc * att.s.lames ** (u >= 1 ? CHOC.percageExpo : -CHOC.percageExpo));
    // Renvoi : une partie du choc absorbé par la toupie endurante revient sur l'attaquant (frapper un roc fait mal)
    if (CHOC.renvoi) att.rotation -= (perte * (1 - garde) / cible.rotationMax) * att.rotationMax * CHOC.renvoi;
    defenseCible *= garde;
  }
  let crit = false;
  if (att.s.crit && Math.random() < att.s.crit) crit = true; // mêmes critiques que contre les cafards (Louis, 29/11) ; appliqué APRÈS l'adoucissement
  // Second souffle : en duel, chaque coup porté redonne un peu de rotation (même plafond que contre les cafards)
  if (att.s.souffle) {
    const gain = att.s.souffle * CHOC.souffleDuel * att.rotationMax * 0.5 ** (att.souffleN || 0); // dégressif : ÷2 à chaque coup
    att.souffleN = (att.souffleN || 0) + 1; att.rotation = Math.min(att.rotationMax, att.rotation + gain); att.souffleRendu += gain;
  }
  // Charge d'élan : le PREMIER coup porté du duel garde tout l'élan du lancer (plus de dégâts selon l'Élan)
  if (CHOC.charge && !att.aCharge) { att.aCharge = true; perte *= 1 + CHOC.charge * (att.s.elanNiv || 0); }
  // Défense (Poids, Inertie) : frapper une toupie lourde et stable coûte de la rotation à l'attaquant (recul) — c'est ainsi
  // qu'en compétition la défense bat l'attaque. Calculé avant le plafond : un coup énorme fait reculer fort.

  // Plafond progressif d'un coup (28/11) : vitesse et lames se multipliaient (jusqu'à 4× la rotation adverse en UN coup).
  // Les petits coups ne changent presque pas ; un coup énorme tend vers coupMax de la rotation de la cible : un duel reste un échange.
  if (CHOC.coupMax) { const pm = CHOC.coupMax * cible.rotationMax; perte = pm * (1 - Math.exp(-perte / pm)); } // coupMax 0 depuis le 29/11 : plus de plafond
  // Coups énormes adoucis SANS plafond (29/11, combats épiques) : au-delà de « coupDoux » de la rotation, la perte croît en logarithme
  // (un coup 2× plus fort fait toujours plus mal, mais pas 2× plus) : on n'élimine plus une toupie pleine d'un seul contact
  if (CHOC.coupDoux) { const pm = CHOC.coupDoux * cible.rotationMax; if (perte > pm) perte = pm * (1 + Math.log(perte / pm)); }
  if (crit) perte *= att.s.critMult; // un critique double VRAIMENT le coup (30/11 : avant l'adoucissement, il ne rapportait presque rien)
  perte *= defenseCible; // Défense de la cible (Inertie, Endurance) sur le coup RÉEL : un tank encaisse vraiment (30/11)
  // Recul (Défense) : calculé sur le coup RÉEL (après adoucissement). Avant le 30/11, il l'était sur le coup brut : une toupie
  // d'attaque qui frappait à 500 % prenait un recul énorme et se tuait elle-même au premier contact.
  // Blocage (avant le recul : un coup bloqué ne fait RIEN, ni dégâts ni recul — comme l'explique l'aide)
  if (cible.s.blocage && Math.random() < cible.s.blocage) {
    // Renvoi (3/12, Louis) : la lame glisse sur la protection et l'ATTAQUANT encaisse une part du coup qu'il voulait porter
    // (blocageRenvoi × ce coup, rapporté à sa propre rotation), et il est repoussé (même projection qu'un coup normal)
    if (CHOC.blocageRenvoi) {
      att.rotation -= (perte / cible.rotationMax) * att.rotationMax * CHOC.blocageRenvoi;
      const dx = att.x - cible.x, dz = att.z - cible.z, d = Math.hypot(dx, dz) || 1, dv = (CHOC.projection * perte * CHOC.blocageRenvoi) / (att.s.masse / 20);
      att.vx += (dx / d) * dv; att.vz += (dz / d) * dv;
    }
    cb.choc?.(att, cible, 0, true, false, contact); return;
  }
  if (CHOC.renvoiDefense) att.rotation -= (perte / cible.rotationMax) * att.rotationMax * CHOC.renvoiDefense
    / cible.s.inertie; // (3/12, Louis) le POIDS de la cible ne change pas les pertes de rotation : il ne joue que sur la projection
  if (CHOC.recul) att.rotation -= (perte / cible.rotationMax) * att.rotationMax * CHOC.recul * (att.s.seuilChute / cible.s.seuilChute); // recul : plus l'attaquant est instable face à sa cible, plus il recule (sans seuil ni plafond)
  // Blocage (1/12) : un % des coups reçus est ANNULÉ (remplace l'ancienne carapace « 1er gros choc annulé », trop forte)
  // Projection (Louis, 29/11) : plus le coup fait de dégâts, plus la cible est projetée ; son poids la retient
  // (vitesse ajoutée = projection × dégâts ÷ (poids / 20 g), plafonnée). Une plume frappée fort valse, une lourde bouge peu.
  if (CHOC.projection && perte > 0) {
    const dx = cible.x - att.x, dz = cible.z - att.z, d = Math.hypot(dx, dz) || 1;
    const dv = (CHOC.projection * perte) / (cible.s.masse / 20); // sans plafond (Louis 29/11)
    cible.vx += (dx / d) * dv; cible.vz += (dz / d) * dv;
  }
  cible.rotation -= perte;
  cb.choc?.(att, cible, perte, false, crit, contact);
}

function animerChute(t, dt) {
  t.tombe += dt;
  const k = Math.min(1, t.tombe / 0.9); // chute plus longue : on la voit
  t.mesh.inclinaison.rotation.x = k * k * 1.45;
  t.mesh.racine.position.y = k * 0.01;
  t.vx *= 0.9; t.vz *= 0.9;
}
