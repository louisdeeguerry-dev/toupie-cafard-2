// Fabrique le modèle 3D d'une toupie à partir de ses 4 pièces. Tout est dessiné en code (comme le jeu 1).
import * as THREE from 'three';
import { PIECE } from './data/pieces.js';
import { GLTFLoader } from '../vendor/jsm/loaders/GLTFLoader.js';
import { lamesRangees } from './lamesFormes.js';
import { mergeGeometries } from '../vendor/jsm/loaders/BufferGeometryUtils.js';
import { habillerSkin, familleSkin } from './skins.js';
import { fabriquesUniques } from './piecesUniques.js';
import { MODELES_24 } from './data/pieces24.js';
import { fabriques24 } from './pieces24.js'; // 28/12 : les 24 nouvelles pièces
import { sansVernis } from './compat.js'; // mode sûr : pas de vernis ni d'irisation (pilotes PowerVR)
// Skins mythiques portés par le joueur (ids de pièces) : défaut des toupies créées sans liste explicite
export const mesSkins = new Map(); // skins portés par le joueur : id de pièce → famille
// 18/12 (étape 3, emboîtement) : les pièces dessinées par le code tiennent dans leur gabarit (base r ≤ 25,5 mm, rien au-dessus de son
// haut sous l'âme, alésage des couronnes ≥ 26,2 mm ; contrôle : outils/emboitement/controle.mjs). Anciennes formes : globalThis.__FORMES_AVANT_EMBOITEMENT = true
export const EMBOITE = () => !globalThis.__FORMES_AVANT_EMBOITEMENT;
export function definirMesSkins(skins) { mesSkins.clear(); for (const [id, f] of Object.entries(skins || {})) mesSkins.set(id, f); }

// ---------------------------------------------------------------- Modèles détaillés (Blender : outils/blender/toupies.py)
// Chargés au démarrage ; tant qu'ils ne sont pas là (ou s'ils manquent), le jeu garde les formes simples.
// Chaque objet du modèle a un RÔLE (corps / acier / sombre) : on lui applique les matériaux du jeu (couleur de la pièce…).
// 6/12 : pointe-piece, couronne-tirelire et base-plume (outils/blender/pieces4.py) ; une pièce dont l'id a son propre modèle
// (base-plume) le prend à la place du modèle de sa forme (voir nomModele)
export const PIECES_AVANT_27_12 = !!globalThis.__PIECES_AVANT_27_12; // 27/12 : true = anciens dessins des pièces embellies (outils/blender/pieces8.py), archive-2026-12-27
export const MODELES_DISPO = ['standard', 'clou', 'foreuse', 'diamant', 'bille', 'ventouse', 'piece'].map(f => 'pointe-' + f)
  .concat(['standard', 'lourde', 'legere', 'gyro', 'noyau', 'tresor', 'tirelire', 'plume'].map(f => 'base-' + f))
  .concat(['standard', 'large', 'dents', 'bouclier', 'lames', 'inertie', 'tirelire'].map(f => 'couronne-' + f), ['lanceur-boitier'])
  .concat(['vide', 'oeil', 'aimant', 'ressort', 'flamme', 'sangsue', 'cyclone', 'fer', 'carapace', 'dragon', 'gland', 'phenix', 'boussole', 'ruche'].map(f => 'ame-' + f))
  .concat(['lanceur-pied', 'lanceur-manche', 'cafard', 'decor-bureau', 'decor-objets' /* 17/12 : objets du bureau séparés, animés au clic (outils/blender/decor2.py) */, 'terrain-rebond', 'terrain-collant', 'terrain-cuve', 'boite-ferrures'])
  // 10/12 : pièces spécialisées (une seule stat) et ressort spirale, modélisés dans outils/blender/pieces5.py (un modèle par id)
  .concat(['pointe-pivot', 'pointe-rubis', 'pointe-chercheuse', 'couronne-amulettes', 'couronne-rempart', 'couronne-cerceau', 'ame-pepite', 'ame-enclume', 'ame-araignee', 'ressort-spirale'])
  .concat(['couronne-canif', 'couronne-eventail', 'couronne-faucheuse', 'ame-parapluie', 'ame-libellule', 'base-masselottes', 'base-tiroirs']) // 27/12 : pièces des Lames déployables (outils/blender/pieces7.py)
  .concat(['couronne-moletee', 'base-roue-libre', 'ame-de', 'ressort-poussoir', 'pointe-crampons', 'base-savonnette', 'couronne-miroir', 'engrenage-graisse']) // 26/12 : pièces du Coup de pouce (outils/blender/pieces6.py)
  .concat(PIECES_AVANT_27_12 ? [] : ['base-coffre', 'base-coeur', 'ame-avare', 'ame-miel', 'ame-trefle', 'ame-coeur', 'ame-meute', 'base-pendule', 'couronne-ailettes', 'pointe-patin']) // 27/12 : pièces embellies (les autres gardent le nom de leur ancien modèle)
  .concat(MODELES_24.filter(id => PIECE[id])) // 28/12 : un modèle ne se télécharge que si sa pièce est dans le jeu
  .concat(PIECE['couronne-reacteurs'] ? ['couronne-reacteurs'] : []) // 30/12 : couronne mythique à deux réacteurs (outils/blender/pieces10.py)
  .concat(['socle-augmentes'])
  .concat(['couronne-flasque', 'ame-socle-code', 'pointe-platine']); // 18/12 (étape 3) : pièces de montage des pièces du code (outils/blender, Artiste) ; voir montage() // 18/12 : socle des augmentes v2, bras à cardan (outils/blender/socle.py)
const SCENES = {};
// Modèle tel qu'exporté, avec ses propres couleurs (décor du bureau)
export const modeleBrut = nom => SCENES[nom]?.clone();
// Géométries d'un modèle, par nom d'objet, avec sa position déjà appliquée (cafards : bugs.js)
export const geometriesModele = nom => MODELES[nom] && Object.fromEntries(MODELES[nom].map(p => [p.nom, p.geo.clone().applyMatrix4(p.matrice)]));
export const modeleCharge = nom => !!MODELES[nom];
const MODELES = {};
// Performance (téléphones) : toutes les parties d'un modèle qui ont le même matériau sont fusionnées en UNE géométrie
// (une perle, une vis, une pièce de monnaie… ne coûtent plus chacune un appel de dessin)
const FUSION = {};
function fusionner(parts) {
  const parRole = {};
  for (const p of parts) {
    let g = p.geo.clone().applyMatrix4(p.matrice);
    for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a) && !(a === 'color' && p.role === 'peint')) g.deleteAttribute(a);
    if (g.index) g = g.toNonIndexed();
    (parRole[p.role] ||= []).push(g);
  }
  return Object.entries(parRole).map(([role, geos]) => {
    const geo = geos.length > 1 ? mergeGeometries(geos) : geos[0];
    return geo ? { nom: role, role, geo, matrice: new THREE.Matrix4() } : null;
  }).filter(Boolean);
}
const V = new URL(import.meta.url).searchParams.get('v') || '0'; // anti-cache : même empreinte que ce module (outils/versionner.mjs)
const MONTAGE_7_AVANT = !!globalThis.__MONTAGE_7_AVANT;
const URL_BASE_GYRO = PIECES_AVANT_27_12 && !MONTAGE_7_AVANT ? 'assets/modeles/archive-2026-12-27/base-gyro.glb?v=02b4c24e' : MONTAGE_7_AVANT
  ? 'assets/modeles/archive-2026-12-19/base-gyro.glb?v=de23eeea'
  : `assets/modeles/base-gyro.glb?v=${V}`;
const URL_DECOR_OBJETS = globalThis.__BUREAU_BOIS_AVANT
  ? 'assets/modeles/archive-2026-12-19/decor-objets.glb?v=47c844f5'
  : 'assets/modeles/decor-objets.glb?v=1cd43cd6';
const URL_MODELES = { 'decor-objets': URL_DECOR_OBJETS, 'base-gyro': URL_BASE_GYRO };
if (PIECES_AVANT_27_12) for (const nom of ['ame-flamme', 'ame-sangsue', 'ame-cyclone', 'pointe-ventouse']) URL_MODELES[nom] = `assets/modeles/archive-2026-12-27/${nom}.glb`;
export const PERF_SOLO_AVANT = !!globalThis.__PERF_SOLO_AVANT;
export const DUEL_PRECHARGE_AVANT = !!globalThis.__DUEL_PRECHARGE_AVANT; // 27/12 : true = ancien chargement du duel (shaders de l'écran VS et des toupies compilés d'un coup à l'ouverture, image figée)
const chargeur = new GLTFLoader(), demandes = new Map(), termines = new Set();
const MODELES_BRUTS = new Set(['cafard', 'decor-bureau', 'decor-objets', 'socle-augmentes']);
function chargerModele(nom) {
  if (!demandes.has(nom)) demandes.set(nom, chargeur.loadAsync(URL_MODELES[nom] || `assets/modeles/${nom}.glb?v=${V}`).then(g => {
    const parts = [];
    g.scene.updateMatrixWorld(true);
    SCENES[nom] = g.scene;
    g.scene.traverse(o => { if (o.isMesh && !o.geometry.attributes.uv) uvCylindre(o.geometry); });
    g.scene.traverse(o => { if (o.isMesh) parts.push({ nom: o.name, geo: o.geometry, role: o.name.match(RE_ROLE)?.[1] || 'corps', matrice: o.matrixWorld.clone() }); });
    MODELES[nom] = parts;
    if (PERF_SOLO_AVANT || !MODELES_BRUTS.has(nom)) FUSION[nom] = fusionner(parts);
  }).catch(() => { /* modèle absent : formes simples */ }).finally(() => termines.add(nom)));
  return demandes.get(nom);
}
const momentLibre = () => new Promise(ok => {
  if (typeof requestIdleCallback === 'function') requestIdleCallback(ok, { timeout: 500 });
  else setTimeout(ok, 32);
});
let fond = null;
export function chargerModeles(noms) {
  if (noms) return Promise.all([...new Set(noms)].map(chargerModele));
  if (PERF_SOLO_AVANT) return Promise.all(MODELES_DISPO.map(chargerModele));
  // Les appels sans liste (jeu et outils) attendent tout le catalogue, par deux en arrière-plan.
  return (fond ||= Promise.all([0, 1].map(async depart => {
    for (let i = depart; i < MODELES_DISPO.length; i += 2) {
      const nom = MODELES_DISPO[i];
      if (!demandes.has(nom)) await momentLibre();
      await chargerModele(nom);
    }
  })));
}
export function modelesEquipe(equipe) {
  return ['pointe', 'base', 'couronne', 'ame', 'engrenage', 'ressort'].flatMap(slot => { // 26/12 : lanceur compris (ressort spirale, poussoir, engrenage graissé), sinon il gardait sa forme de secours
    const piece = PIECE[equipe[slot]];
    const nom = piece && nomModele(slot, piece);
    return MODELES_DISPO.includes(nom) ? [nom] : [];
  });
}
export const modelesEquipePrets = equipe => modelesEquipe(equipe).every(nom => termines.has(nom));
let matAcierM = null, matSombreM = null, matBlancM = null, matOrM = null, matOeilM = null;
// Ajoute un motif (relief + rugosité) à un matériau partagé des modèles
function detailler(m, motif) {
  const t = textures(motif);
  return Object.assign(m, { bumpMap: t.relief, bumpScale: RELIEF[motif] * 0.7, roughnessMap: t.relief, roughness: Math.min(1, m.roughness * 1.3) });
}
const PIERRES_ROLES = ['rubis', 'saphir', 'emeraude', 'perle'];
const ROLES = ['peint', 'acier', 'sombre', 'or', 'blanc', 'oeil', 'rubis', 'saphir', 'emeraude', 'perle'];
// Le rôle est le SUFFIXE du nom (« vis0_acier ») : chercher le mot n'importe où trouvait « or » dans « c-or-ps » (tout devenait doré)
const RE_ROLE = new RegExp(`_(${ROLES.join('|')})(?:[._]\\d+)*$`);
// Pierres et perles (base au trésor) : matériaux partagés, brillants
const PIERRES = {};
const pierre = role => (PIERRES[role] ||= sansVernis(new THREE.MeshPhysicalMaterial(role === 'perle'
  ? { color: 0xf6efe4, roughness: 0.25, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.1, sheen: 1, sheenColor: 0xffe6f0 }
  : { color: { rubis: 0xd4102c, saphir: 0x1f4fe0, emeraude: 0x10a858 }[role], roughness: 0.05, metalness: 0.1, clearcoat: 1, emissive: { rubis: 0x4a0008, saphir: 0x08164a, emeraude: 0x053a1c }[role] })));
// Les modèles Blender n'ont pas de coordonnées de texture : projection cylindrique autour de l'axe (u = tour, v = hauteur),
// pour que les motifs du jeu (tourné, moleté, brossé, martelé) apparaissent sur les pièces
function uvCylindre(geo) {
  const p = geo.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z);
    uv[2 * i] = Math.atan2(z, x) / (2 * Math.PI) + 0.5;
    uv[2 * i + 1] = y * 40 + r * 25; // les faces planes (dessus) reçoivent aussi un motif, en anneaux
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}
export const modeleDetaille = (nom, matCorps, y = 0) => modele(nom, matCorps, y);
// 18/12 : flasque de couronne, socle d'âme et platine de pointe dessinés par l'Artiste ; null (ancienne primitive) si __FORMES_AVANT_EMBOITEMENT ou modèle absent
const montage = (nom, matCorps, y) => EMBOITE() ? modele(nom, matCorps, y) : null;
// Modèle d'une pièce : le sien s'il existe (ex. base-plume), sinon celui de sa forme (ex. base-legere)
const nomModele = (slot, p) => MODELES_DISPO.includes(p.id) ? p.id : slot + '-' + p.forme;
function modele(nom, matCorps, y, matPeint = null) { // matPeint : matière des parties peintes par sommet (rôle « peint », 27/12)
  const parts = FUSION[nom] || MODELES[nom];
  if (!parts) return null;
  matAcierM ||= detailler(new THREE.MeshStandardMaterial({ color: 0xc9d0d8, metalness: 0.95, roughness: 0.22 }), 'brosse');
  matSombreM ||= detailler(new THREE.MeshStandardMaterial({ color: 0x23272e, metalness: 0.4, roughness: 0.5 }), 'grene');
  matOrM ||= detailler(matRivetOr.clone(), 'martele');
  matBlancM ||= new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x555555, roughness: 0.3 });
  if (!matOeilM) { matOeilM = new THREE.MeshStandardMaterial({ color: 0xffb020, emissive: 0xff8a00, emissiveIntensity: 1.6, roughness: 0.2 }); matOeilM.userData.pulse = { base: 1.6, vit: 2.5 }; } // yeux et runes qui brillent (dragon) ; 8/12 : ils palpitent en jeu (physics.js)
  const g = new THREE.Group();
  g.position.y = y;
  for (const p of parts) {
    const m = new THREE.Mesh(p.geo, p.role === 'acier' ? matAcierM : p.role === 'sombre' ? matSombreM : p.role === 'or' ? matOrM : p.role === 'blanc' ? matBlancM : p.role === 'oeil' ? matOeilM : PIERRES_ROLES.includes(p.role) ? pierre(p.role) : p.role === 'peint' ? matPeint || matCorps : matCorps);
    p.matrice.decompose(m.position, m.quaternion, m.scale);
    m.userData.geoPartagee = true; // géométrie partagée entre toutes les toupies : ne pas la détruire
    m.userData.matPartage = p.role !== 'corps' && p.role !== 'peint';
    g.add(m);
  }
  return g;
}

// ---------------------------------------------------------------- Textures d'usinage (dessinées une fois, partagées)
// Chaque motif raconte comment la pièce est fabriquée (règle 5) :
// - « tourne » : stries de tour (pièce usinée en tournant) ; « moletage » : losanges d'accroche des couronnes ;
// - « brosse » : métal brossé (pointes, lames) ; « martele » : métal martelé (pièces lourdes).
// Le même dessin sert de relief (bumpMap), de rugosité (roughnessMap) et de légère variation de teinte (map).
const motifs = {};
const alea = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
function dessiner(nom) {
  // 3/12 : 512 px (au lieu de 256) — les motifs restent définis sur 256 unités, échantillonnés 2× plus finement
  const T = 512, K = T / 256;
  const c = document.createElement('canvas'); c.width = c.height = T;
  const g = c.getContext('2d'), img = g.createImageData(T, T), d = img.data;
  const ecrire = f => { for (let Y = 0; Y < T; Y++) for (let X = 0; X < T; X++) { const v = Math.max(0, Math.min(255, f(X / K, Y / K) * 255)), i = (Y * T + X) * 4; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } };
  // Bruit de valeur raccordable (la texture se répète sans couture), sommé sur plusieurs octaves
  const grille = n => { const t = Array.from({ length: n * n }, () => alea()); return (x, y) => {
    const fx = x * n / 256, fy = y * n / 256, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const v = (i, j) => t[((j % n + n) % n) * n + ((i % n + n) % n)];
    return (v(x0, y0) * (1 - sx) + v(x0 + 1, y0) * sx) * (1 - sy) + (v(x0, y0 + 1) * (1 - sx) + v(x0 + 1, y0 + 1) * sx) * sy; }; };
  const fbm = (...tailles) => { const gs = tailles.map(grille); return (x, y) => gs.reduce((s, f, i) => s + f(x, y) / 2 ** i, 0) / gs.reduce((s, _, i) => s + 1 / 2 ** i, 0); };
  // Cellules (Voronoï raccordable) : distance au bord de cellule le plus proche
  const cellules = n => { // même résultat au bit près, 13 à 17 fois plus vite : par carreau de 8 unités, on ne garde que les points qui peuvent être les deux plus proches
    const pts = [], C = 8, cases = []; for (let i = 0; i < n; i++) { const px = alea() * 256, py = alea() * 256; for (let ox = -256; ox <= 256; ox += 256) for (let oy = -256; oy <= 256; oy += 256) pts.push([px, py, ox, oy]); }
    return (x, y) => { const i = (x / C | 0) * 64 + (y / C | 0); let l = cases[i];
      if (!l) { const cx = (x / C | 0) * C + C / 2, cy = (y / C | 0) * C + C / 2, d = pts.map(p => Math.hypot(cx - p[0] - p[2], cy - p[1] - p[3])), s = [...d].sort((a, b) => a - b)[1] + C * Math.SQRT2 + 1e-6; l = cases[i] = pts.filter((_, k) => d[k] <= s); }
      let d1 = 1e9, d2 = 1e9; for (const p of l) { const dd = Math.hypot(x - p[0] - p[2], y - p[1] - p[3]); if (dd < d1) { d2 = d1; d1 = dd; } else if (dd < d2) d2 = dd; } return d2 - d1; }; };
  const rayures = Array.from({ length: 14 }, () => ({ x0: alea() * 256, y0: alea() * 256, a: (alea() - 0.5) * 0.6, l: 30 + alea() * 90 }));
  const rayure = (x, y) => rayures.some(r => { const dx = x - r.x0, dy = y - r.y0, t = dx * Math.cos(r.a) + dy * Math.sin(r.a); return t > 0 && t < r.l && Math.abs(-dx * Math.sin(r.a) + dy * Math.cos(r.a)) < 0.35; });
  if (nom === 'tourne') { const l = Array.from({ length: 256 }, () => alea()); ecrire((x, y) => 0.72 + 0.18 * Math.sin(y * 1.6) * Math.sin(y * 0.23) + 0.1 * l[y | 0]); }
  else if (nom === 'moletage') ecrire((x, y) => { const k = (Math.PI * 2 * 16) / 256, a = Math.abs(Math.sin(x * k + y * k)), b = Math.abs(Math.sin(x * k - y * k)); return 0.45 + 0.55 * Math.min(a, b) ** 0.6; });
  else if (nom === 'brosse') { const l = Array.from({ length: 256 }, () => alea()); ecrire((x, y) => 0.68 + 0.27 * l[y | 0] + 0.05 * alea() - (rayure(x, y) ? 0.25 : 0)); }
  // « roche » : météorite (noyau) — bosses et creux irréguliers
  else if (nom === 'roche') { const n = fbm(4, 8, 16, 32); ecrire((x, y) => 0.25 + 0.95 * n(x, y) ** 1.4); }
  // « craquelure » : émail de céramique (tirelire) — fines fissures du vernis
  else if (nom === 'craquelure') { const c1 = cellules(26), n = grille(32); ecrire((x, y) => 0.95 - 0.35 * Math.max(0, 1 - c1(x, y) / 1.6) + 0.06 * n(x, y)); }
  // « grene » : plastique grené (pièces sombres, lanceur) — grain fin et serré
  else if (nom === 'grene') { const n = fbm(64, 128); ecrire((x, y) => 0.55 + 0.45 * n(x, y) + 0.08 * alea()); }
  // « anodise » : aluminium anodisé (base légère) — très fin brossage + piqûres
  else if (nom === 'anodise') { const l = Array.from({ length: 256 }, () => alea()), n = grille(96); ecrire((x, y) => 0.86 + 0.05 * l[y | 0] - 0.1 * (n(x, y) > 0.86 ? 1 : 0)); }
  // ---- 3/12 : nouvelles matières (Louis : « ajoute vraiment de la texture sur les pièces ») ----
  // « ecailles » : écailles imbriquées (dragon, carapace, base à écailles) — rangées décalées, bord sombre, bombé au centre
  else if (nom === 'ecailles') { const S = 32, R = 19; ecrire((x, y) => {
    const r0 = Math.floor(y / (S / 2));
    for (const r of [r0 + 1, r0]) { const cy = r * S / 2, dec = (r % 2) * S / 2, cx = Math.round((x - dec) / S) * S + dec, dd = Math.hypot(x - cx, y - cy);
      if (dd < R && y <= cy) { const k = dd / R; return 0.35 + 0.6 * (1 - k * k) + (k > 0.86 ? -0.25 : 0); } }
    return 0.3; }); }
  // « carbone » : fibre de carbone tissée en sergé (pièces légères, ailettes) — mèches qui alternent de sens
  else if (nom === 'carbone') ecrire((x, y) => { const u = Math.floor(x / 8), v = Math.floor(y / 8), sens = ((u + v) & 3) < 2;
    const t = sens ? y % 8 : x % 8, fibre = 0.5 + 0.5 * Math.sin((sens ? x : y) * 2.4);
    return 0.35 + 0.4 * Math.sin(Math.PI * t / 8) + 0.12 * fibre; });
  // « maille » : cotte de mailles et chaîne — anneaux entrelacés en quinconce
  else if (nom === 'maille') ecrire((x, y) => { let m = 0; const S = 16;
    for (const [ox, oy] of [[0, 0], [S / 2, S / 2]]) { const cx = Math.round((x - ox) / S) * S + ox, cy = Math.round((y - oy) / S) * S + oy, e = Math.abs(Math.hypot(x - cx, y - cy) - 6);
      m = Math.max(m, e < 1.8 ? 1 - e / 1.8 : 0); }
    return 0.2 + 0.8 * m; });
  // « grave » : gravure ornementale (pièces d'or, gyroscope, pendule) — frises de losanges et de points entre deux filets
  else if (nom === 'grave') ecrire((x, y) => { const v = y % 32, filet = v < 2 || (v > 14 && v < 16) ? 0.35 : 0;
    const u = x % 16, w = v < 15 ? v : v - 16, losange = Math.abs(u - 8) + Math.abs(w - 7.5) < 5 ? 0.25 : 0, point = Math.hypot(u - 8, w - 7.5) < 1.5 ? 0.3 : 0;
    return 0.9 - filet - losange + point; });
  // « cuivre » : cuivre patiné (bobines) — taches de vert-de-gris et marbrures
  else if (nom === 'cuivre') { const n = fbm(8, 16, 32), t = fbm(4, 8); ecrire((x, y) => 0.7 + 0.2 * n(x, y) - (t(x, y) > 0.62 ? 0.35 : 0)); }
  // « cristal » : cristal taillé (pointes de cristal, diamant) — facettes aux arêtes vives
  else if (nom === 'cristal') { const c1 = cellules(18); ecrire((x, y) => { const e = c1(x, y); return e < 1.4 ? 1 : 0.55 + 0.25 * Math.min(1, e / 20); }); }
  // « cuir » : caoutchouc grainé (ventouse, caoutchouc, friction) — grain serré et petits plis
  else if (nom === 'cuir') { const n = fbm(32, 64, 128), c1 = cellules(40); ecrire((x, y) => 0.5 + 0.35 * n(x, y) - (c1(x, y) < 1.2 ? 0.25 : 0)); }
  // « bois » : bois veiné (crayon) — cernes ondulés
  else if (nom === 'bois') { const n = fbm(4, 8); ecrire((x, y) => { const v = Math.sin((y + 40 * n(x, y)) * 0.55); return 0.55 + 0.3 * v * v + 0.1 * n(x * 4 % 256, y); }); }
  // « plume » (6/12, base plume) : UV du modèle Blender (u = le long de la plume, v = en travers, rachis au milieu) —
  // barbes fines en chevrons vers le bout, quelques barbes séparées, rachis clair
  else if (nom === 'plume') { const n = grille(24), b = grille(64); ecrire((x, y) => { const e = Math.abs(y - 128), c = x * 1.6 - e * 1.4;
    if (e < 2.2) return 0.98;
    const fil = 0.5 + 0.5 * Math.sin(c * 2.1), trou = n(c, c * 0.5) > 0.78 && e > 30 ? 0.3 : 0;
    return 0.62 + 0.22 * fil + 0.1 * b(x, y) - trou - 0.12 * (e / 128) ** 3; }); }
  // « rouille » (6/12) : métal piqué et taché de rouille (engrenage rouillé)
  else if (nom === 'rouille') { const n = fbm(8, 16, 32, 64), c1 = cellules(30); ecrire((x, y) => 0.35 + 0.55 * n(x, y) ** 1.6 - (c1(x, y) < 1.5 ? 0.2 : 0)); }
  else if (nom === 'martele') {
    ecrire(() => 0.85);
    g.putImageData(img, 0, 0); g.scale(K, K);
    for (let i = 0; i < 70; i++) { // coups de marteau : petites cuvettes rondes
      const x = alea() * 256, y = alea() * 256, r = 8 + alea() * 14, rg = g.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, 'rgba(40,40,40,.55)'); rg.addColorStop(0.7, 'rgba(120,120,120,.2)'); rg.addColorStop(1, 'rgba(255,255,255,.15)');
      g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    return c;
  }
  g.putImageData(img, 0, 0);
  return c;
}
// À AJOUTER juste avant « const REPET = » dans src/topMesh.js ; et, dans textures(), « const c = dessiner(nom); » devient « const c = prets[nom] || dessiner(nom); delete prets[nom]; »
// Les textures d'usinage se dessinent à part (Worker) pendant l'accueil : plus aucune image retenue quand une pièce apparaît. Même dessin, même code ; seul le hasard du grain est tiré ailleurs.
const prets = {}; let prechauffe = false;
export function prechaufferMotifs() {
  if (prechauffe || typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return; prechauffe = true;
  try {
    const code = `const document = { createElement: () => new OffscreenCanvas(1, 1) }; const alea = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })(); ${dessiner}
      onmessage = e => { for (const nom of e.data) { const c = dessiner(nom), d = c.getContext('2d').getImageData(0, 0, c.width, c.height); postMessage({ nom, d }, [d.data.buffer]); } postMessage({}); };`;
    const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' })), w = new Worker(url), fin = () => { w.terminate(); URL.revokeObjectURL(url); }; w.onerror = fin;
    w.onmessage = ({ data: { nom, d } }) => { if (!nom) return fin(); if (motifs[nom]) return; const c = document.createElement('canvas'); c.width = d.width; c.height = d.height; c.getContext('2d').putImageData(d, 0, 0); prets[nom] = c; };
    w.postMessage(Object.keys(REPET).filter(n => !motifs[n]).sort((a, b) => /cuir|cristal|rouille|craquelure/.test(b) - /cuir|cristal|rouille|craquelure/.test(a)));
  } catch { /* secours : dessinées au besoin, comme avant */ }
}
const REPET = { plume: [1, 1], tourne: [1, 1], moletage: [10, 1], brosse: [1, 1], martele: [2, 1], roche: [2, 1], craquelure: [3, 1], grene: [4, 2], anodise: [1, 1], ecailles: [6, 2], carbone: [6, 2], maille: [8, 2], grave: [8, 2], cuivre: [2, 1], cristal: [2, 1], cuir: [3, 1], bois: [2, 1], rouille: [2, 2] };
// Profondeur du relief selon le motif (un moletage ou une roche se sentent davantage qu'un brossage)
const RELIEF = { plume: 0.0008, tourne: 0.0014, moletage: 0.0022, brosse: 0.0012, martele: 0.0018, roche: 0.006, craquelure: 0.0012, grene: 0.0008, anodise: 0.0005, ecailles: 0.0025, carbone: 0.0009, maille: 0.0024, grave: 0.0016, cuivre: 0.001, cristal: 0.0015, cuir: 0.0014, bois: 0.0012, rouille: 0.0022 };
function textures(nom) {
  if (motifs[nom]) return motifs[nom];
  const c = prets[nom] || dessiner(nom); delete prets[nom];
  const fab = srgb => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...REPET[nom]); t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return (motifs[nom] = { map: fab(true), relief: fab(false) });
}
// 3/12 : chaque pièce a SA matière (ce qu'on voit dit de quoi elle est faite — règle 5) ; sinon le motif de sa forme
const MOTIF_PIECE = {
  'pointe-ventouse': 'cuir', 'pointe-caoutchouc': 'cuir', 'pointe-friction': 'cuir', 'pointe-crayon': 'bois', 'pointe-silex': 'roche', 'pointe-cristal': 'cristal',
  'pointe-diamant': 'cristal', 'pointe-foreuse': 'tourne', 'pointe-piece': 'grave', 'pointe-ressort': 'tourne', 'pointe-patin': 'brosse',
  'base-ecailles': 'ecailles', 'base-cotte': 'maille', 'base-braise': 'roche', 'base-coffre': 'martele', 'base-pendule': 'grave', 'base-gyro': 'grave',
  'base-plume': 'plume', 'couronne-tirelire': 'craquelure', 'base-tresor': 'grave', 'base-coeur': 'craquelure', 'base-lestee': 'martele', 'base-aimantee': 'brosse',
  'couronne-crocs': 'ecailles', 'couronne-chaine': 'maille', 'couronne-or': 'grave', 'couronne-galet': 'roche', 'couronne-broyeuse': 'martele',
  'couronne-epines': 'martele', 'couronne-bobinee': 'cuivre', 'couronne-ailettes': 'carbone', 'couronne-tisseuse': 'grene',
  'ame-dragon': 'ecailles', 'ame-carapace': 'ecailles', 'ame-coeur': 'craquelure',
};
const motifDe = (p, defaut) => MOTIF_PIECE[p?.id] ?? defaut;
export const ECAILLES_DRAGON = [24, 3]; // répétition des écailles le long du corps du dragon (UV du modèle Blender : u = longueur)
// Finition selon la rareté : épique = reflet satiné ; légendaire = irisé (comme une pièce de collection)
function finition(m, p) {
  if (!p) return m;
  if (p.rarete === 'legendaire' || p.rarete === 'mythique') Object.assign(m, { iridescence: 0.7, iridescenceIOR: 1.6, clearcoat: 1, clearcoatRoughness: 0.08 });
  else if (p.rarete === 'epique') Object.assign(m, { sheen: 0.6, sheenRoughness: 0.35, sheenColor: new THREE.Color(0xffffff), clearcoat: Math.max(m.clearcoat, 0.8) });
  return m;
}
export const matPiece = (...a) => mat(...a); // matière vernie + texture (aussi pour le lanceur)
const mat = (couleur, o = {}, motif = null) => {
  // Matériau « vernis » : une couche de vernis brillante sur la peinture métallisée (reflets nets, détails lisibles)
  const m = sansVernis(new THREE.MeshPhysicalMaterial({ color: couleur, roughness: 0.35, metalness: 0.55, clearcoat: 0.6, clearcoatRoughness: 0.18, ...o }));
  if (motif) {
    const t = textures(motif);
    Object.assign(m, { map: t.map, bumpMap: t.relief, bumpScale: RELIEF[motif], roughnessMap: t.relief, roughness: Math.min(1, m.roughness * 1.4) });
  }
  return m;
};

// Une lame de faucille : dos épais et courbe, fil tranchant brillant, talon riveté sur l'anneau.
// Elle est inclinée vers l'avant dans le sens de rotation (elle « fauche »).
let geoLame = null, geoFil = null;
function lame(matLame, matFil) {
  if (!geoLame) {
    const sh = new THREE.Shape();
    sh.moveTo(0, -0.0035); sh.lineTo(0.004, -0.004);
    sh.quadraticCurveTo(0.017, -0.004, 0.026, 0.006); // tranchant extérieur, courbe
    sh.quadraticCurveTo(0.014, 0.0015, 0.004, 0.0035); // dos
    sh.lineTo(0, 0.0035); sh.closePath();
    geoLame = new THREE.ExtrudeGeometry(sh, { depth: 0.0016, bevelEnabled: true, bevelThickness: 0.0005, bevelSize: 0.0004, bevelSegments: 2, curveSegments: 10 });
    geoLame.translate(0, 0, -0.0008); geoLame.rotateX(Math.PI / 2);
    const fil = new THREE.CurvePath();
    fil.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.005, 0, -0.0042), new THREE.Vector3(0.017, 0, -0.0042), new THREE.Vector3(0.026, 0, 0.006)));
    geoFil = new THREE.TubeGeometry(fil, 12, 0.0006, 4);
  }
  const g = new THREE.Group();
  g.add(new THREE.Mesh(geoLame, matLame), new THREE.Mesh(geoFil, matFil));
  const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.0018, 0.0018, 0.0034, 10), mat(0x2b2f36, { metalness: 0.9, roughness: 0.3 }));
  rivet.position.set(0.0025, 0, 0);
  g.add(rivet);
  g.rotation.order = 'YXZ';
  return g;
}
// Rivets dorés : un par niveau au-delà du premier (on voit d'un coup d'œil qu'une pièce est montée en niveau)
const matRivetOr = new THREE.MeshStandardMaterial({ color: 0xffc531, metalness: 0.9, roughness: 0.25, emissive: 0x4a3000, emissiveIntensity: 0.3 });
function rivetsNiveau(g, k, rayon, y) {
  for (let i = 0; i < k - 1; i++) {
    const a = (i / Math.max(1, k - 1)) * Math.PI * 2 + 0.3;
    const r = new THREE.Mesh(new THREE.SphereGeometry(0.0022, 10, 8), matRivetOr);
    r.position.set(Math.cos(a) * rayon, y, Math.sin(a) * rayon); r.scale.y = 0.6;
    g.add(r);
  }
}

function pointeBrut(p, k = 1) {
  const g = new THREE.Group(), m = finition(mat(p.couleur, {}, motifDe(p, 'brosse')), p);
  let h = 0.018;
  // Modèle détaillé (Blender) s'il est chargé, avec le matériau propre à la forme
  const matM = p.forme === 'diamant' ? finition(mat(p.couleur, { metalness: 0.2, roughness: 0.05, emissive: 0x2a5a6a, emissiveIntensity: 0.4 }, motifDe(p, 'cristal')), p)
    : p.forme === 'bille' ? mat(p.couleur, { metalness: 0.9, roughness: 0.1 })
    : p.forme === 'ventouse' ? finition(mat(p.couleur, { metalness: 0.1, roughness: 0.7 }, motifDe(p, 'cuir')), p)
    : p.forme === 'piece' ? finition(mat(p.couleur, { metalness: 0.85, roughness: 0.22 }, motifDe(p, 'grave')), p) : m;
  const md = modele(nomModele('pointe', p), matM, 0);
  if (md) { g.add(md); return { g, h: p.forme === 'clou' ? 0.022 : p.forme === 'diamant' ? 0.02 : 0.018 }; }
  if (matM !== m) matM.dispose();
  switch (p.forme) {
    case 'piece': { // Pointe pièce d'or (4/12) : pas de cône — juste un collier qui tient la pièce ; la pièce (signature) touche le sol par sa tranche
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.006, 0.004, 24), m); col.position.y = h - 0.002; g.add(col);
      break;
    }
    case 'clou': {
      h = 0.022;
      const tige = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.016, 12), m);
      tige.position.y = 0.012;
      const bout = new THREE.Mesh(new THREE.ConeGeometry(0.0035, 0.006, 12), m);
      bout.rotation.x = Math.PI; bout.position.y = 0.003;
      const tete = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.002, 20), m);
      tete.position.y = 0.021;
      g.add(tige, bout, tete);
      break;
    }
    case 'foreuse': {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.018, 24), m);
      cone.rotation.x = Math.PI; cone.position.y = 0.009;
      g.add(cone);
      for (let i = 0; i < 4; i++) { // filets de la foreuse
        const r = 0.004 + i * 0.003;
        const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0012, 6, 20), mat(0x6e5206));
        t.rotation.x = Math.PI / 2; t.position.y = 0.003 + i * 0.004;
        g.add(t);
      }
      break;
    }
    case 'diamant': {
      const d = new THREE.Mesh(new THREE.OctahedronGeometry(0.008, 0), mat(p.couleur, { metalness: 0.2, roughness: 0.05, emissive: 0x2a5a6a, emissiveIntensity: 0.4 }));
      d.scale.y = 1.3; d.position.y = 0.0104;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.006, 0.006, 20), mat(0xd4af37));
      col.position.y = 0.017;
      g.add(d, col);
      h = 0.02;
      break;
    }
    case 'bille': {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.007, 20, 14), mat(p.couleur, { metalness: 0.9, roughness: 0.1 }));
      b.position.y = 0.007;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.006, 0.01, 20), mat(0x7f8c8d));
      col.position.y = 0.014;
      g.add(b, col);
      break;
    }
    case 'ventouse': {
      const v = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.005, 24), mat(p.couleur, { metalness: 0.1, roughness: 0.7 }));
      v.position.y = 0.0025;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.006, 0.013, 20), mat(0x7f8c8d));
      col.position.y = 0.011;
      g.add(v, col);
      break;
    }
    default: {
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.018, 20), m);
      c.rotation.x = Math.PI; c.position.y = 0.009;
      g.add(c);
    }
  }
  return { g, h };
}

function rotorGyro(y, detaille) {
  const repere = detaille && !MONTAGE_7_AVANT;
  const segments = 32, geo = new THREE.TorusGeometry(0.017, 0.003, 8, segments);
  if (repere) {
    // Deux secteurs peints font lire la rotation sans agrandir l'enveloppe du rotor.
    const couleurs = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < geo.attributes.position.count; i++) {
      const secteur = (i % (segments + 1)) % 16;
      couleurs.set(secteur >= 3 && secteur <= 5 ? [0.20, 0.56, 0.50] : [1, 1, 1], i * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(couleurs, 3));
  }
  const t = new THREE.Mesh(geo, mat(0x9fe8d8, { emissive: 0x1f7a68, emissiveIntensity: 0.6, vertexColors: repere }));
  t.position.y = y + 0.008;
  t.rotation.x = repere || EMBOITE() ? Math.PI / 2.2 : Math.PI / 2.4;
  // Physics.js fait tourner Z local, normal au tore, sans déplacer l'axe incliné.
  t.userData.gyro = !detaille || !MONTAGE_7_AVANT;
  t.name = 'rotor-gyro';
  return t;
}

function baseBrut(p, y, k = 1) {
  // Chaque base montre comment elle est faite : acier martelé (lourde), alu anodisé (légère), émail craquelé (tirelire),
  // or martelé (trésor), roche (météorite), métal tourné (les autres)
  const motif = motifDe(p, { lourde: 'martele', legere: 'anodise', tirelire: 'craquelure', tresor: 'martele', noyau: 'roche' }[p.forme] || 'tourne');
  const g = new THREE.Group(), m = finition(mat(p.couleur, p.forme === 'tirelire' ? { metalness: 0.05, roughness: 0.25, clearcoat: 1 } : {}, motif), p);
  let r = 0.026, h = 0.014;
  const matN = p.forme === 'noyau' ? mat(p.couleur, { emissive: 0x4a1a7a, emissiveIntensity: 0.5, flatShading: true }, 'roche')
    // base plume : vraies plumes (mates, duveteuses, visibles des deux côtés)
    : p.id === 'base-plume' && modeleCharge('base-plume') ? finition(mat(p.couleur, { metalness: 0, roughness: 0.8, clearcoat: 0, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xffffff), side: THREE.DoubleSide }, 'plume'), p) : m;
  const md = modele(nomModele('base', p), matN, y);
  if (md) {
    g.add(md);
    if (p.forme === 'gyro') g.add(rotorGyro(y, true));
    if (p.forme === 'legere') return { g, top: y + 0.014 };
    if (p.forme === 'noyau' || p.forme === 'tresor' || p.forme === 'tirelire') return { g, top: y + 0.017 };
    if (p.forme === 'lourde') { r = 0.029; h = 0.017; }
    rivetsNiveau(g, k, r * 0.78, y + h + 0.0006);
    return { g, top: y + h };
  }
  if (matN !== m) matN.dispose();
  switch (p.forme) {
    case 'lourde': r = 0.029; h = 0.017; break;
    case 'legere': {
      const anneau = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.005, 10, 32), m);
      anneau.rotation.x = Math.PI / 2; anneau.position.y = y + 0.007;
      const moyeu = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.014, 16), m);
      moyeu.position.y = y + 0.007;
      g.add(anneau, moyeu);
      for (let i = 0; i < 3; i++) {
        const bras = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.004, 0.004), m);
        bras.position.y = y + 0.007; bras.rotation.y = (i * Math.PI) / 3;
        g.add(bras);
      }
      return { g, top: y + 0.014 };
    }
    case 'gyro': g.add(rotorGyro(y, false)); break;
    case 'coeur': { // base massive : 4 hublots montrent le cœur de réserve logé dans la chambre (Vitalité)
      r = 0.028; h = 0.017;
      const rouge = mat(0xff3b5c, { emissive: 0xb0102a, emissiveIntensity: 0.6 });
      for (let i = 0; i < 4; i++) {
        if (EMBOITE()) { // 18/12 : les hublots passent sur le dessus (r 20,5 mm, entre la couronne et l'âme) : sur le flanc, la couronne les coupait
          const c = new THREE.Mesh(geoCoeur(0.0032, 0.0008), rouge), a = (i * Math.PI) / 2 + Math.PI / 4;
          c.position.set(Math.sin(a) * 0.0205, y + h + 0.0002, Math.cos(a) * 0.0205); c.rotation.set(-Math.PI / 2, 0, a + Math.PI); // pointe vers l'axe
          g.add(c); continue;
        }
        const c = new THREE.Mesh(geoCoeur(0.0045, 0.002), rouge), a = (i * Math.PI) / 2;
        c.position.set(Math.sin(a) * (r * 0.9 + 0.0008), y + h * 0.5, Math.cos(a) * (r * 0.9 + 0.0008)); c.rotation.y = a;
        g.add(c);
      }
      break;
    }
    case 'noyau': {
      const n = new THREE.Mesh(new THREE.IcosahedronGeometry(0.02, 1), mat(p.couleur, { emissive: 0x4a1a7a, emissiveIntensity: 0.5, flatShading: true }));
      n.position.y = y + 0.01; n.scale.y = 0.7;
      g.add(n);
      return { g, top: y + 0.017 };
    }
  }
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.8, h, 40), m);
  c.position.y = y + h / 2;
  g.add(c);
  rivetsNiveau(g, k, r * 0.78, y + h + 0.0006);
  return { g, top: y + h };
}

// Cœur extrudé (Vitalité : Âme cœur, Base cœur de réserve), taille ≈ 2·t, dans le plan XY, épaisseur e
function geoCoeur(t, e) {
  const f = new THREE.Shape();
  f.moveTo(0, -t); f.bezierCurveTo(t * 0.2, -t * 0.55, t, -t * 0.2, t, t * 0.35);
  f.bezierCurveTo(t, t * 0.95, t * 0.2, t * 1.05, 0, t * 0.5);
  f.bezierCurveTo(-t * 0.2, t * 1.05, -t, t * 0.95, -t, t * 0.35);
  f.bezierCurveTo(-t, -t * 0.2, -t * 0.2, -t * 0.55, 0, -t);
  const g = new THREE.ExtrudeGeometry(f, { depth: e, bevelEnabled: false, curveSegments: 10 });
  g.translate(0, 0, -e / 2); return g;
}

function bagueInterieureFlasquee() {
  const centre = 0.0285, rayon = 0.0018, bord = 0.0264, demiEpaisseur = 0.00065;
  const coupe = Math.asin(demiEpaisseur / rayon);
  const profil = [new THREE.Vector2(bord, -demiEpaisseur)];
  for (let i = 0; i <= 20; i++) {
    const a = Math.PI + coupe + (2 * Math.PI - 2 * coupe) * i / 20;
    const c = Math.cos(a);
    // Côté billes, la portée s'arrête à 29,75 mm (enveloppe intérieure des billes à 29,8 mm).
    profil.push(new THREE.Vector2(centre + (c > 0 ? 0.00125 : rayon) * c, rayon * Math.sin(a)));
  }
  // Le flasque se prolonge vers l'alésage, solidaire de la bague intérieure.
  profil.push(new THREE.Vector2(bord, demiEpaisseur), profil[0]);
  return new THREE.LatheGeometry(profil, 48);
}

const Y_BILLES = 0.001;
function bagueExterieureUsinee(centreBilles, rayonBille) {
  const profil = [], rayon = 0.0035, centre = 0.0365, rayonGorge = rayonBille + 0.00015;
  for (let i = 0; i <= 32; i++) {
    const a = 2 * Math.PI * i / 32, c = Math.cos(a), y = rayon * Math.sin(a);
    let r = centre + rayon * c;
    const dy = y - Y_BILLES;
    if (c < 0 && Math.abs(dy) < rayonGorge) {
      r = Math.max(r, centreBilles + Math.sqrt(rayonGorge ** 2 - dy ** 2));
    }
    profil.push(new THREE.Vector2(r, y));
  }
  return new THREE.LatheGeometry(profil, 48);
}

function couronneBrut(p, y, k = 1) {
  const g = new THREE.Group(), m = finition(mat(p.couleur, p.forme === 'tirelire' ? { metalness: 0.05, roughness: 0.25, clearcoat: 1 } : {}, motifDe(p, 'moletage')), p);
  const R = 0.034;
  // Modèle détaillé (Blender) : il remplace l'anneau ; les dents et les lames (nombre selon le niveau) restent ajoutées ici
  const matC = MOTIF_PIECE[p.id] ? m : p.forme === 'bouclier' ? finition(mat(p.couleur, {}, 'brosse'), p) : p.forme === 'inertie' ? finition(mat(p.couleur, { metalness: 1, roughness: 0.2 }, 'tourne'), p) : m;
  const md = modele(nomModele('couronne', p), matC, y);
  const flasqueIntegre = p.forme === 'roulement' && !md && EMBOITE() && !MONTAGE_7_AVANT;
  if (md) g.add(md); else if (matC !== m) matC.dispose();
  switch (md && !['dents', 'lames'].includes(p.forme) ? 'modele' : p.forme) {
    case 'modele': break;
    case 'tirelire': { // Couronne tirelire : anneau de céramique creux et vernis, fentes à pièces et pièces qui dépassent
      const cer = mat(p.couleur, { metalness: 0.05, roughness: 0.25, clearcoat: 1 }, 'craquelure');
      const anneau = new THREE.Mesh(new THREE.TorusGeometry(R, 0.0065, 14, 48), cer); anneau.rotation.x = Math.PI / 2; anneau.position.y = y; g.add(anneau);
      const fente = mat(0x2a1a22), or = mat(0xf1c40f, { metalness: 1, roughness: 0.2 });
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2;
        const f = new THREE.Mesh(new THREE.BoxGeometry(0.0075, 0.0012, 0.0016), fente); f.position.set(Math.cos(a) * R, y + 0.0064, Math.sin(a) * R); f.rotation.y = -a + Math.PI / 2; g.add(f);
        if (i % 2 === 0) { const pc = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.0008, 16), or); pc.position.set(Math.cos(a) * R, y + 0.0078, Math.sin(a) * R); pc.rotation.set(Math.PI / 2, 0, -a); g.add(pc); } }
      break;
    }
    case 'bobine': { // Couronne bobinée (Arc) : anneau de cuivre enroulé de fil — elle charge la bobine Tesla en tournant
      const cuivre = mat(0xc8742a, { metalness: 0.9, roughness: 0.3 });
      const ame = new THREE.Mesh(new THREE.TorusGeometry(R, 0.0035, 10, 48), mat(p.couleur, { metalness: 0.6, roughness: 0.4 }));
      ame.rotation.x = Math.PI / 2; ame.position.y = y; g.add(ame);
      const n = 18 + 4 * k;
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, sp = new THREE.Mesh(new THREE.TorusGeometry(0.0042, 0.0009, 6, 12), cuivre); sp.position.set(Math.cos(a) * R, y, Math.sin(a) * R); sp.rotation.y = -a; g.add(sp); }
      break;
    }
    case 'ailettes': { // Couronne à ailettes (Tourbillon) : pales inclinées qui brassent l'air et aspirent les cafards
      const anneau = new THREE.Mesh(new THREE.TorusGeometry(R - 0.004, 0.003, 8, 40), m); anneau.rotation.x = Math.PI / 2; anneau.position.y = y; g.add(anneau);
      const n = 6 + k;
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, pale = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.0012, 0.006), mat(p.couleur, { metalness: 0.7, roughness: 0.3 }));
        pale.position.set(Math.cos(a) * (R + 0.002), y + 0.001, Math.sin(a) * (R + 0.002)); pale.rotation.set(0.5, -a + 0.6, 0); g.add(pale); }
      break;
    }
    case 'roulement': { // Roulement à billes : bague intérieure (tourne avec la toupie), billes, bague extérieure IMMOBILE (userData.fixe)
      const acier = mat(p.couleur, { metalness: 1, roughness: 0.25 }, 'brosse');
      const geoInt = flasqueIntegre ? bagueInterieureFlasquee()
        : EMBOITE() ? new THREE.TorusGeometry(R - 0.0055, 0.0018, 10, 48) : new THREE.TorusGeometry(R - 0.0135, 0.003, 10, 40);
      const int = new THREE.Mesh(geoInt, acier);
      if (flasqueIntegre) int.name = 'bague-interieure-flasque';
      else int.rotation.x = Math.PI / 2;
      int.position.y = y; g.add(int);
      const fixe = new THREE.Group(); fixe.userData.fixe = true; g.add(fixe);
      const rayonBille = EMBOITE() ? 0.0024 : 0.0032, rB = EMBOITE() ? R - 0.0018 : R - 0.0083;
      const geoExt = flasqueIntegre ? bagueExterieureUsinee(rB, rayonBille)
        : EMBOITE() ? new THREE.TorusGeometry(R + 0.0025, 0.0035, 12, 48) : new THREE.TorusGeometry(R + 0.001, 0.005, 12, 48);
      const ext = new THREE.Mesh(geoExt, mat(p.couleur, { metalness: 0.9, roughness: 0.35 }, 'moletage'));
      if (flasqueIntegre) ext.name = 'bague-exterieure-roulement';
      else ext.rotation.x = Math.PI / 2;
      ext.position.y = y; fixe.add(ext);
      const bille = mat(0xe8edf2, { metalness: 1, roughness: 0.1 }), nb = 10 + 2 * k, geoB = new THREE.SphereGeometry(rayonBille, 10, 8);
      for (let i = 0; i < nb; i++) { const a = (i / nb) * Math.PI * 2, b = new THREE.Mesh(geoB, bille); b.position.set(Math.cos(a) * rB, y + Y_BILLES, Math.sin(a) * rB); fixe.add(b); }
      break;
    }
    case 'prisme': { // Prisme miroir : anneau de verre à facettes ; 3 miroirs inclinés renvoient le rayon du lanceur vers le sol (laser)
      const verre = sansVernis(new THREE.MeshPhysicalMaterial({ color: 0xffd6dc, roughness: 0.05, metalness: 0.1, clearcoat: 1, iridescence: 1, transparent: true, opacity: 0.85, flatShading: true, emissive: 0x5a0010, emissiveIntensity: 0.5 }));
      const anneau = new THREE.Mesh(new THREE.TorusGeometry(R, 0.006, 6, 12), verre); // 12 facettes : du verre taillé
      anneau.rotation.x = Math.PI / 2; anneau.position.y = y; g.add(anneau);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2, f = new THREE.Mesh(geoFacette ||= new THREE.OctahedronGeometry(0.0045, 0), verre); f.userData.geoPartagee = true;
        f.position.set(Math.cos(a) * (R + 0.004), y, Math.sin(a) * (R + 0.004)); f.scale.y = 1.6; g.add(f);
      }
      const miroir = new THREE.MeshStandardMaterial({ color: 0xe8eef5, metalness: 1, roughness: 0.05 });
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.5, mi = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.0012, 0.006), miroir);
        mi.position.set(Math.cos(a) * R, y + 0.007, Math.sin(a) * R); mi.rotation.set(0, -a, 0.7); g.add(mi);
        const point = new THREE.Mesh(new THREE.SphereGeometry(0.0014, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2a3a }));
        point.position.set(Math.cos(a) * R, y + 0.0095, Math.sin(a) * R); g.add(point); // le rayon rouge sur le miroir
      }
      break;
    }
    case 'dents': {
      if (!md) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(R, 0.005, 10, 40), m);
        t.rotation.x = Math.PI / 2; t.position.y = y;
        g.add(t);
      }
      const nd = 6 + 3 * k; // niveau 1 : 9 dents … niveau 5 : 21 dents
      for (let i = 0; i < nd; i++) {
        const d = new THREE.Mesh(new THREE.ConeGeometry(0.004, 0.009, 4), m);
        const a = (i / nd) * Math.PI * 2;
        d.position.set(Math.cos(a) * (R + 0.006), y, Math.sin(a) * (R + 0.006));
        d.rotation.z = -Math.PI / 2; d.rotation.y = -a;
        g.add(d);
      }
      break;
    }
    case 'bouclier': {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.006, R + 0.008, 0.012, 48, 1, true), mat(p.couleur, { side: THREE.DoubleSide }, 'brosse'));
      c.position.y = y;
      const bord = new THREE.Mesh(new THREE.TorusGeometry(R + 0.007, 0.002, 8, 48), mat(0xdfe6ee));
      bord.rotation.x = Math.PI / 2; bord.position.y = y + 0.006;
      g.add(c, bord);
      break;
    }
    case 'lames': {
      if (!md) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(R - 0.006, 0.003, 8, 32), m);
        t.rotation.x = Math.PI / 2; t.position.y = y;
        g.add(t);
      }
      // Niveau 1 : 2 lames, puis une lame de plus par niveau (niv 5 : 6 lames)
      const n = 1 + k, matLame = mat(p.couleur, { metalness: 0.95, roughness: 0.18 }, 'brosse'), matFil = mat(0xf4f7fa, { metalness: 1, roughness: 0.08 });
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, l = lame(matLame, matFil);
        const rl = EMBOITE() ? R - 0.0075 : R - 0.009; l.position.set(Math.cos(a) * rl, y, Math.sin(a) * rl); // 18/12 : pied à 26,5 mm (alésage)
        l.rotation.y = -a;
        g.add(l);
      }
      break;
    }
    case 'large': {
      const t = new THREE.Mesh(new THREE.TorusGeometry(R + 0.008, 0.007, 12, 48), m);
      t.rotation.x = Math.PI / 2; t.position.y = y;
      const d2 = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.008, R + 0.008, 0.003, 48), mat(0x2b2f36, { metalness: 0.3 }));
      d2.position.y = y;
      g.add(t, d2);
      break;
    }
    case 'inertie': {
      const t = new THREE.Mesh(new THREE.TorusGeometry(R + 0.002, 0.008, 14, 48), mat(p.couleur, { metalness: 1, roughness: 0.2 }, 'tourne'));
      t.rotation.x = Math.PI / 2; t.position.y = y;
      g.add(t);
      break;
    }
    default: {
      const t = new THREE.Mesh(new THREE.TorusGeometry(R, 0.006, 12, 40), m);
      t.rotation.x = Math.PI / 2; t.position.y = y;
      g.add(t);
    }
  }
  // Disque qui relie la couronne à la base
  if (!flasqueIntegre) {
    const matD = mat(0x2b2f36, { metalness: 0.3 }, 'tourne'), flasque = montage('couronne-flasque', matD, y);
    if (flasque) g.add(flasque);
    else { const disque = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.003, 40), matD); disque.position.y = y; g.add(disque); }
  }
  if (p.forme !== 'lames' && p.forme !== 'dents') rivetsNiveau(g, k, EMBOITE() ? R - 0.0055 : R - 0.006, y + 0.002); // 18/12 : rivets hors de l'alésage (26,3 mm)
  return { g, modelee: !!md };
}

function ameBrut(p, y, k = 1) {
  const g = new THREE.Group();
  // Modèle détaillé (Blender) : socle vissé + symbole, qui garde la couleur et la LUEUR de niveau de l'âme
  const matA = finition(p.forme === 'vide' ? mat(p.couleur) : mat(p.couleur, { emissive: p.couleur, emissiveIntensity: 0.6 + 0.3 * k }, motifDe(p, null)), p);
  if (p.forme === 'dragon') { // 3/12 (Louis) : écailles bien marquées, couleur sombre et épique (plus de vert fluo), à peine lumineux
    const rep = ECAILLES_DRAGON, carte = matA.map.clone(), relief = matA.bumpMap.clone();
    carte.repeat.set(...rep); relief.repeat.set(...rep); carte.needsUpdate = relief.needsUpdate = true;
    Object.assign(matA, { map: carte, bumpMap: relief, roughnessMap: relief, bumpScale: 0.006, emissiveIntensity: 0.05 + 0.03 * k, metalness: 0.55, roughness: 0.42,
      sheen: 0.8, sheenRoughness: 0.3, sheenColor: new THREE.Color(0xd4a017), clearcoat: 0.5, clearcoatRoughness: 0.25 });
  }
  const md = modele('ame-' + p.forme, matA, y);
  if (md) { g.add(md); return { g }; }
  matA.dispose();
  const socle = montage('ame-socle-code', mat(p.couleur, { emissive: p.couleur, emissiveIntensity: 0.6 + 0.3 * k }), y); // 18/12 : socle vissé de l'Artiste (filet à la couleur de l'âme)
  if (socle) g.add(socle);
  else { const pastille = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.012, 0.004, 32), mat(0x1b1e23, { metalness: 0.2 })); pastille.position.y = y + 0.002; g.add(pastille); }
  const lum = { emissive: p.couleur, emissiveIntensity: 0.6 + 0.3 * k }; // l'âme brille plus fort à chaque niveau
  const s = y + 0.006;
  let sym;
  switch (p.forme) {
    case 'flamme': sym = new THREE.Mesh(new THREE.ConeGeometry(0.005, 0.012, 10), mat(p.couleur, lum)); sym.position.y = s + 0.004; break;
    case 'tesla': { // Bobine Tesla : bobinage de cuivre (spires) sur un noyau, sphère de décharge lumineuse au sommet
      sym = new THREE.Group();
      const cuivre = mat(0xc8742a, { metalness: 0.9, roughness: 0.3 });
      for (let i = 0; i < 6; i++) { const sp = new THREE.Mesh(new THREE.TorusGeometry(0.0042, 0.0009, 6, 18), cuivre); sp.rotation.x = Math.PI / 2; sp.position.y = s + 0.001 + i * 0.0018; sym.add(sp); }
      const noyau = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.012, 10), mat(0x9aa3ad, { metalness: 0.9, roughness: 0.25 })); noyau.position.y = s + 0.005; sym.add(noyau);
      const tore = new THREE.Mesh(new THREE.TorusGeometry(0.0045, 0.0016, 8, 20), mat(0xd9e2ec, { metalness: 1, roughness: 0.2 })); tore.rotation.x = Math.PI / 2; tore.position.y = s + 0.0125; sym.add(tore);
      const boule = new THREE.Mesh(new THREE.SphereGeometry(0.0025, 12, 8), mat(p.couleur, { emissive: p.couleur, emissiveIntensity: 1.2 + 0.3 * k })); boule.position.y = s + 0.0135; sym.add(boule);
      break;
    }
    case 'filiere': { // Filière : bobine de fil de soie (deux joues + fil enroulé) et buse conique qui lance les toiles
      sym = new THREE.Group();
      const joue = mat(0x8a6a45, { roughness: 0.6 });
      for (const dy of [0.001, 0.008]) { const j = new THREE.Mesh(new THREE.CylinderGeometry(0.0058, 0.0058, 0.0012, 18), joue); j.position.y = s + dy; sym.add(j); }
      const fil = new THREE.Mesh(new THREE.CylinderGeometry(0.0046, 0.0046, 0.0062, 18), mat(p.couleur, { emissive: p.couleur, emissiveIntensity: 0.25 + 0.15 * k, roughness: 0.9 })); fil.position.y = s + 0.0045; sym.add(fil);
      const buse = new THREE.Mesh(new THREE.ConeGeometry(0.0022, 0.005, 10), mat(0xd9e2ec, { metalness: 0.8, roughness: 0.25 })); buse.position.y = s + 0.0112; sym.add(buse);
      break;
    }
    case 'fer': sym = new THREE.Mesh(new THREE.TorusGeometry(0.0055, 0.0016, 8, 20, Math.PI * 1.4), mat(p.couleur, lum)); sym.rotation.z = -Math.PI * 0.2; sym.position.y = s + 0.006; break;
    case 'aimant': sym = new THREE.Mesh(new THREE.TorusGeometry(0.005, 0.0018, 8, 16, Math.PI), mat(p.couleur, lum)); sym.position.y = s + 0.002; break;
    case 'ressort': {
      sym = new THREE.Group();
      for (let i = 0; i < 3; i++) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(0.005, 0.0012, 6, 16), mat(p.couleur, lum));
        t.rotation.x = Math.PI / 2; t.position.y = s + i * 0.0025;
        sym.add(t);
      }
      break;
    }
    case 'sangsue': sym = new THREE.Mesh(new THREE.SphereGeometry(0.005, 14, 10), mat(p.couleur, lum)); sym.scale.y = 1.4; sym.position.y = s + 0.002; break;
    case 'oeil': {
      sym = new THREE.Group();
      const blanc = new THREE.Mesh(new THREE.SphereGeometry(0.006, 14, 10), mat(0xffffff, { emissive: 0x555555 }));
      const pupille = new THREE.Mesh(new THREE.SphereGeometry(0.003, 10, 8), mat(p.couleur, lum));
      blanc.scale.y = 0.6; pupille.position.y = 0.003; pupille.scale.y = 0.5;
      sym.add(blanc, pupille); sym.position.y = s;
      break;
    }
    case 'orage': {
      sym = new THREE.Group();
      for (let i = 0; i < 3; i++) {
        const z = new THREE.Mesh(new THREE.BoxGeometry(0.0025, 0.0025, 0.007), mat(p.couleur, lum));
        z.position.set((i % 2 ? 1 : -1) * 0.0015, s + 0.001 + i * 0.002, (i - 1) * 0.004);
        z.rotation.y = i % 2 ? 0.6 : -0.6;
        sym.add(z);
      }
      break;
    }
    case 'cyclone': {
      sym = new THREE.Group();
      for (let i = 0; i < 3; i++) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(0.0065 - i * 0.0018, 0.0011, 6, 16), mat(p.couleur, lum));
        t.rotation.x = Math.PI / 2; t.position.y = s + i * 0.0022;
        sym.add(t);
      }
      break;
    }
    case 'dragon': { // Dragon couché sur son trésor : pile de pièces d'or (Tirelire +) et corps enroulé autour, tête dressée qui chasse les cafards (Nid −)
      sym = new THREE.Group();
      const or = mat(0xf5c542, { metalness: 0.5, roughness: 0.3, emissive: 0xb07800, emissiveIntensity: 0.5 + 0.2 * k });
      for (let i = 0; i < 4; i++) { const pc = new THREE.Mesh(new THREE.CylinderGeometry(0.0034, 0.0034, 0.0011, 16), or); pc.position.set(Math.cos(i * 2.1) * 0.0007, s + i * 0.0012, Math.sin(i * 2.1) * 0.0007); sym.add(pc); }
      const ecaille = mat(0x1f7a3c, { metalness: 0.5, roughness: 0.4, emissive: 0x0b3d1c, emissiveIntensity: 0.4 + 0.2 * k });
      const corps = new THREE.Mesh(new THREE.TorusGeometry(0.0062, 0.0017, 8, 28, Math.PI * 1.65), ecaille); corps.rotation.x = Math.PI / 2; corps.position.y = s + 0.0012; sym.add(corps);
      const queue = new THREE.Mesh(new THREE.ConeGeometry(0.0014, 0.005, 8), ecaille); queue.rotation.z = Math.PI / 2; queue.position.set(0.0068, s + 0.0012, -0.0024); sym.add(queue);
      const cou = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0016, 0.006, 8), ecaille); cou.position.set(0.0062, s + 0.0038, 0); cou.rotation.z = 0.35; sym.add(cou);
      const tete = new THREE.Mesh(new THREE.BoxGeometry(0.0045, 0.0026, 0.003), ecaille); tete.position.set(0.0068, s + 0.0068, 0); sym.add(tete);
      for (const dz of [-0.0009, 0.0009]) {
        const corne = new THREE.Mesh(new THREE.ConeGeometry(0.0005, 0.0026, 6), or); corne.position.set(0.0056, s + 0.0089, dz); corne.rotation.z = 0.5; sym.add(corne);
        const oeil = new THREE.Mesh(new THREE.SphereGeometry(0.00045, 6, 4), mat(0xff3b1a, { emissive: 0xff3b1a, emissiveIntensity: 1.2 })); oeil.position.set(0.0091, s + 0.0074, dz); sym.add(oeil);
      }
      break;
    }
    case 'gland': { // Âme écureuil (Tirelire) : un gland, la réserve qu'on garde pour plus tard
      sym = new THREE.Group();
      const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 14, 10), mat(p.couleur, lum)); fruit.scale.y = 1.25; fruit.position.y = s + 0.004; sym.add(fruit);
      const cupule = new THREE.Mesh(new THREE.SphereGeometry(0.0046, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x6b4423, { roughness: 0.9 })); cupule.position.y = s + 0.0062; sym.add(cupule);
      const queue = new THREE.Mesh(new THREE.CylinderGeometry(0.0006, 0.0008, 0.003, 6), mat(0x4a2f17)); queue.position.y = s + 0.012; sym.add(queue);
      break;
    }
    case 'phenix': { // Âme de phénix (Souffle, Vitalité) : flamme-oiseau aux ailes déployées, qui renaît de ses cendres
      sym = new THREE.Group();
      const corpsP = new THREE.Mesh(new THREE.ConeGeometry(0.0025, 0.009, 10), mat(p.couleur, lum)); corpsP.position.y = s + 0.0055; sym.add(corpsP);
      for (const sx of [-1, 1]) { const aileP = new THREE.Mesh(new THREE.ConeGeometry(0.0018, 0.008, 6), mat(0xffb347, lum)); aileP.position.set(sx * 0.0042, s + 0.006, 0); aileP.rotation.z = sx * 1.1; sym.add(aileP); }
      const cendres = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0055, 0.0015, 12), mat(0x3a3a3a, { roughness: 1 })); cendres.position.y = s + 0.0008; sym.add(cendres);
      break;
    }
    case 'boussole': { // Âme boussole (Veine, Précision) : cadran et aiguille aimantée — elle trouve les bonnes offres
      sym = new THREE.Group();
      const cadran = new THREE.Mesh(new THREE.CylinderGeometry(0.0062, 0.0062, 0.0016, 24), mat(0xf2e6c9, { roughness: 0.6 })); cadran.position.y = s + 0.001; sym.add(cadran);
      const bord = new THREE.Mesh(new THREE.TorusGeometry(0.0062, 0.0008, 8, 24), mat(0xd4a017, { metalness: 1, roughness: 0.25 })); bord.rotation.x = Math.PI / 2; bord.position.y = s + 0.0018; sym.add(bord);
      const aig = new THREE.Mesh(new THREE.ConeGeometry(0.0012, 0.009, 4), mat(p.couleur, lum)); aig.rotation.z = Math.PI / 2; aig.position.y = s + 0.0024; sym.add(aig);
      break;
    }
    case 'ruche': { // Âme ruche (Nid, Combo) : ruche de paille en anneaux — elle attire les cafards en essaim
      sym = new THREE.Group();
      for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.0055 - i * 0.0011, 0.0013, 8, 20), mat(p.couleur, lum)); t.rotation.x = Math.PI / 2; t.position.y = s + 0.0012 + i * 0.0022; sym.add(t); }
      const trou = new THREE.Mesh(new THREE.CircleGeometry(0.0011, 10), mat(0x1b1206)); trou.position.set(0, s + 0.0015, 0.0062); sym.add(trou);
      break;
    }
    case 'trefle': { // Âme trèfle : un trèfle à QUATRE feuilles (4 cœurs en croix) sur sa tige
      sym = new THREE.Group();
      for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(geoCoeur(0.0042, 0.0016), mat(p.couleur, lum)); f.rotation.set(-Math.PI / 2, 0, i * Math.PI / 2 + Math.PI); f.position.set(Math.sin(i * Math.PI / 2) * 0.0032, s + 0.002, Math.cos(i * Math.PI / 2) * 0.0032); sym.add(f); }
      const tige = new THREE.Mesh(new THREE.CylinderGeometry(0.0005, 0.0006, 0.005, 6), mat(0x2d6a2d)); tige.position.set(0.002, s + 0.0005, 0.002); tige.rotation.z = 0.8; sym.add(tige);
      break;
    }
    case 'bourse': { // Âme avare : une bourse pleine, nouée serré, et deux pièces qui débordent
      sym = new THREE.Group();
      const sac = new THREE.Mesh(new THREE.SphereGeometry(0.0052, 16, 12), mat(p.couleur, { ...lum, roughness: 0.8, metalness: 0.1 }, 'cuir')); sac.scale.y = 0.9; sac.position.y = s + 0.004; sym.add(sac);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.0016, 0.0028, 0.003, 12), mat(p.couleur, { roughness: 0.8 }, 'cuir')); col.position.y = s + 0.0092; sym.add(col);
      const lien = new THREE.Mesh(new THREE.TorusGeometry(0.0019, 0.0005, 6, 16), mat(0x8b5a2b)); lien.rotation.x = Math.PI / 2; lien.position.y = s + 0.0085; sym.add(lien);
      for (const sx of [-1, 1]) { const pc = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.0007, 16), mat(0xf1c40f, { metalness: 1, roughness: 0.2 })); pc.position.set(sx * 0.0055, s + 0.001, 0.002); pc.rotation.z = sx * 0.4; sym.add(pc); }
      break;
    }
    case 'patte': { // Âme de meute : empreinte de patte de loup (coussinet + 4 doigts griffus)
      sym = new THREE.Group();
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.0034, 14, 10), mat(p.couleur, lum)); c.scale.set(1.15, 0.45, 1); c.position.set(0, s + 0.0012, 0.0014); sym.add(c);
      for (let i = 0; i < 4; i++) { const a = -0.75 + i * 0.5, x = Math.sin(a) * 0.0058, z = -Math.cos(a) * 0.0046; const d_ = new THREE.Mesh(new THREE.SphereGeometry(0.0016, 12, 8), mat(p.couleur, lum)); d_.scale.set(1, 0.5, 1.2); d_.position.set(x, s + 0.0012, z); sym.add(d_);
        const gr = new THREE.Mesh(new THREE.ConeGeometry(0.0005, 0.002, 5), mat(0xeeeeee)); gr.position.set(x * 1.35, s + 0.0013, z * 1.35); gr.rotation.set(Math.PI / 2 * Math.cos(a), 0, -Math.PI / 2 * Math.sin(a)); sym.add(gr); }
      break;
    }
    case 'pot': { // Âme de miel : pot de miel en terre, couvercle, coulée de miel qui brille
      sym = new THREE.Group();
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0034, 0.0075, 18), mat(0x9c6b3c, { roughness: 0.8, metalness: 0 }, 'craquelure')); pot.position.y = s + 0.0038; sym.add(pot);
      const miel = new THREE.Mesh(new THREE.SphereGeometry(0.0038, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(p.couleur, { ...lum, roughness: 0.15, clearcoat: 1 })); miel.position.y = s + 0.0075; sym.add(miel);
      const goutte = new THREE.Mesh(new THREE.SphereGeometry(0.0012, 10, 8), mat(p.couleur, { ...lum, roughness: 0.1 })); goutte.scale.y = 1.8; goutte.position.set(0.0041, s + 0.005, 0); sym.add(goutte);
      break;
    }
    case 'coeur': sym = new THREE.Mesh(geoCoeur(0.006, 0.003), mat(p.couleur, lum)); sym.rotation.x = -Math.PI / 2; sym.position.y = s; break;
    case 'carapace': sym = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.003, 6), mat(p.couleur, lum)); sym.position.y = s; break;
    default: sym = new THREE.Mesh(new THREE.SphereGeometry(0.004, 12, 8), mat(p.couleur)); sym.position.y = s;
  }
  g.add(sym);
  return { g };
}


// ---------------------------------------------------------------- Signatures (3/12, Louis : « chaque pièce doit avoir son identité »)
// Plusieurs pièces partagent une forme de base (modèle Blender) : chacune reçoit ici SON détail, mécaniquement parlant
// (masselottes de plomb, mailles, braises, crocs, lame de patin…), et parfois un petit effet animé (userData.pulse : lueur
// qui palpite ; userData.balancier : pendule) joué par physics.js.
const SIG = (() => {
  const M = (c, o = {}, motif = null) => mat(c, o, motif);
  const anneauDe = (g, n, f) => { for (let i = 0; i < n; i++) f(i, (i / n) * Math.PI * 2); };
  const pulse = (m, base, vit = 3) => { m.userData.pulse = { base, vit }; return m; };
  const add = (g, geo, m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); g.add(o); return o; };
  return {
    // ---- bases (d.y0 = bas, d.y1 = haut, d.r = rayon)
    'base-plume': (g, p, d) => { if (modeleCharge('base-plume')) return; // 6/12 : modèle Blender (vraies plumes) ; sinon l'ancien repli
      const m = M(0xf5f1e6, { metalness: 0, roughness: 0.8, transparent: true, opacity: 0.75, side: THREE.DoubleSide }, 'carbone'), geo = new THREE.ConeGeometry(0.0032, 0.017, 8);
      anneauDe(g, 8, (i, a) => { const o = add(g, geo, m, Math.cos(a) * d.r * 0.85, d.y1 + 0.001, Math.sin(a) * d.r * 0.85, Math.PI / 2, 0, -a - Math.PI / 2 + 0.5, 1.2, 1.3, 0.2); o.userData.ondule = i; }); },
    // ---- couronnes (d.y = hauteur, d.R = rayon)
    // ---- pointes (d.h = hauteur de la pointe)
    'pointe-piece': (g, p, d) => { if (modeleCharge('pointe-piece')) return; // 6/12 : modèle Blender (pièce frappée + mâchoires) ; sinon l'ancien repli
      const or = M(0xf1c40f, { metalness: 1, roughness: 0.18 }, 'grave');
      const r = 0.0082, cy = r + 0.0007; add(g, new THREE.CylinderGeometry(r, r, 0.0018, 40), or, 0, cy, 0, 0, 0, Math.PI / 2); add(g, new THREE.TorusGeometry(r, 0.0007, 6, 40), M(0xd4a017, { metalness: 1, roughness: 0.3 }), 0, cy, 0, 0, Math.PI / 2, 0); }, // la toupie tourne sur la TRANCHE de la pièce (le bord touche le sol)
    // ---- 4/12 (critique visuelle) : les pièces dont l'aspect trompait
    'base-noyau': (g, p, d) => { const roc = M(0x1c1a22, { metalness: 0.2, roughness: 0.9, flatShading: true }, 'roche'), lave = pulse(M(0xff4a14, { emissive: 0xff3300, emissiveIntensity: 1.1 }), 1.1, 2.5);
      if (EMBOITE()) { roc.dispose(); // 18/12 : plus de 2e roche (le modèle a la sienne ; elle entrait de 11,7 mm dans l'âme) ; les veines de lave sur le dessus, autour de l'âme
        anneauDe(g, 5, (i, a) => add(g, new THREE.BoxGeometry(0.0065, 0.0008, 0.0012), lave, Math.cos(a) * 0.0205, d.y1 + 0.0003, Math.sin(a) * 0.0205, 0, -a, 0)); return; }
      add(g, new THREE.IcosahedronGeometry(0.011, 0), roc, 0, d.y1 + 0.003, 0, 0.3, 0.5, 0.2, 1.25, 0.75, 1.25);
      anneauDe(g, 5, (i, a) => add(g, new THREE.BoxGeometry(0.010, 0.0012, 0.0012), lave, Math.cos(a) * 0.0045, d.y1 + 0.004 + 0.0015 * (i % 2), Math.sin(a) * 0.0045, 0.4, -a, 0.3)); },
    'couronne-inertie': (g, p, d) => { if (!d.modelee || MONTAGE_7_AVANT) add(g, new THREE.TorusGeometry(d.R + 0.002, 0.0075, 16, 48), M(0x3b3f46, { metalness: 1, roughness: 0.25 }, 'tourne'), 0, d.y, 0, Math.PI / 2, 0, 0, 1, 1, 1.6); },
    'pointe-diamant': (g, p, d) => add(g, new THREE.OctahedronGeometry(0.0085, 0), M(0xdff6ff, { metalness: 0.1, roughness: 0.02, emissive: 0x6fbcd6, emissiveIntensity: 0.35, flatShading: true, transparent: true, opacity: 0.9 }, 'cristal'), 0, 0.0065, 0, 0, 0.4, 0, 1, 1.25, 1),
    'pointe-foreuse': (g, p, d) => { const m = M(0x4a4f57, { metalness: 1, roughness: 0.3 }, 'tourne'); add(g, new THREE.ConeGeometry(0.0055, 0.018, 16), m, 0, -0.003, 0, Math.PI, 0, 0);
      for (let j = 0; j < 5; j++) add(g, new THREE.TorusGeometry(0.0048 - j * 0.0009, 0.0006, 6, 16), m, 0, 0.004 - j * 0.0028, 0, Math.PI / 2 + 0.25, 0, j * 0.6); },
    'pointe-ventouse': (g, p, d) => add(g, new THREE.SphereGeometry(0.0085, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(0x55efc4, { metalness: 0, roughness: 0.2, transparent: true, opacity: 0.6, side: THREE.DoubleSide }), 0, 0.0005, 0, Math.PI, 0, 0, 1, 0.6, 1),
    'pointe-bille': (g, p, d) => add(g, new THREE.SphereGeometry(0.006, 24, 16), M(0xe8edf2, { metalness: 1, roughness: 0.05 }), 0, 0.0035, 0),
    'pointe-clou': (g, p, d) => add(g, new THREE.CylinderGeometry(0.0012, 0.0004, 0.014, 8), M(0xc9d0d8, { metalness: 1, roughness: 0.25 }, 'brosse'), 0, -0.004, 0),
    'base-coeur': (g, p, d) => { const m = pulse(M(0xe8435a, { emissive: 0xc0392b, emissiveIntensity: 0.6 }), 0.6, 4);
      // 18/12 : le cœur qui bat passe sur le dessus à r 20,5 mm (à r 10 il entrait de 6 mm dans l'âme), entre deux hublots
      const c = EMBOITE() ? add(g, geoCoeur(0.0042, 0.0016), m, 0, d.y1 + 0.0006, 0.0205, -Math.PI / 2, 0, Math.PI) : add(g, new THREE.Mesh(geoCoeur(0.007, 0.004)).geometry, m, 0, d.y1 + 0.004, d.r * 0.4, -Math.PI / 2, 0, 0); c.userData.bat = true; },
    // ---- âmes (d.y = haut de la base)
  };
})();
function signature(p, g, d) { const f = p && SIG[p.id]; if (f) f(g, p, d); }
// 6/12 : pièces à silhouette propre (src/piecesUniques.js) — elles remplacent la forme partagée ET la signature
let UNIQUE = null;
const unique = p => p && (UNIQUE ||= { ...fabriquesUniques({ mat, finition, rivetsNiveau, geoCoeur, montage }), ...fabriquesDecembre(), ...fabriquesPouce(), ...fabriquesLames(), ...fabriques24({ mat, finition, rivetsNiveau, modele, montage, modeleCharge, partie }), ...(PIECES_AVANT_27_12 || MONTAGE_7_AVANT ? {} : fabriquesEmbellies()) })[p.id];
function pointe(p, k = 1) { if (unique(p)) return unique(p)(p, k); const r = pointeBrut(p, k); signature(p, r.g, { h: r.h }); return r; }
function base(p, y, k = 1) { if (unique(p)) return unique(p)(p, y, k); const r = baseBrut(p, y, k); signature(p, r.g, { y0: y, y1: r.top, r: p?.forme === 'lourde' ? 0.029 : 0.026 }); return r; }
function couronne(p, y, k = 1) { if (unique(p)) return unique(p)(p, y, k); const r = couronneBrut(p, y, k); signature(p, r.g, { y, R: 0.034, modelee: r.modelee }); return r; }
function ame(p, y, k = 1) {
  const r = unique(p) ? unique(p)(p, y, k) : ameBrut(p, y, k); if (!unique(p)) signature(p, r.g, { y });
  // 4/12 (critique visuelle : âmes illisibles) : le symbole est agrandi ×1,3 autour de son socle
  const piv = new THREE.Group(); piv.position.y = y; piv.scale.setScalar(1.3);
  for (const c of [...r.g.children]) { c.position.y -= y; piv.add(c); }
  r.g.add(piv); return r;
}

// Renvoie { racine, inclinaison, rotor } : racine = position sur le bureau, inclinaison = penche quand la toupie faiblit,
// rotor = ce qui tourne.
let geoFacette = null; // 30/12 : facette du prisme, une seule forme pour toutes les toupies (dessinées en un envoi, toupiesGroupees.js)
export function creerToupie(equipe, nivPieces = {}, skins = mesSkins) {
  const racine = new THREE.Group(), inclinaison = new THREE.Group(), rotor = new THREE.Group();
  racine.add(inclinaison); inclinaison.add(rotor);
  const P = id => PIECE[id];
  const N = id => Math.max(1, nivPieces[id] || 1); // niveau de chaque pièce : il se voit (lames, dents, rivets, lueur)
  const pt = pointe(P(equipe.pointe), N(equipe.pointe));
  const bs = base(P(equipe.base), pt.h, N(equipe.base));
  const cr = couronne(P(equipe.couronne), pt.h + (bs.top - pt.h) * 0.45, N(equipe.couronne));
  const am = ame(P(equipe.ame), bs.top, N(equipe.ame));
  rotor.add(pt.g, bs.g, cr.g, am.g);
  for (const [slot, g] of [['pointe', pt.g], ['base', bs.g], ['couronne', cr.g], ['ame', am.g]]) { const f = familleSkin(skins, equipe[slot]); if (f) habillerSkin(g, equipe[slot], P(equipe[slot])?.couleur, f); }
  racine.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  // parts : chaque pièce est un groupe à part (vue éclatée de l'atelier)
  return { racine, inclinaison, rotor, parts: { pointe: pt.g, base: bs.g, couronne: cr.g, ame: am.g } };
}

export function libererToupie(t) {
  t.racine.traverse(o => { if (o.isMesh) { if (!o.userData.geoPartagee) o.geometry.dispose(); if (!o.userData.matPartage) o.material.dispose(); } });
  t.racine.removeFromParent();
}

// ---------------------------------------------------------------- 26/12 : pièces de docs/IDEES-PIECES.md (soucoupe, compte-tours, hélice, retournable, masselottes)
// Dessinées en MILLIMÈTRES. Assembleur : toutes les formes d'une même matière sont fondues en un seul maillage (peu d'appels de dessin sur téléphone).
export function assembleur(g, y = 0) {
  const lots = new Map(), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  return {
    poser(geo, m, x = 0, yy = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
      geo.applyMatrix4(M4.compose(new THREE.Vector3(x, yy, z), Q.setFromEuler(E.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
      if (!geo.index) geo.setIndex([...Array(geo.attributes.position.count).keys()]);
      if (!lots.has(m)) lots.set(m, []); lots.get(m).push(geo);
    },
    finir() { for (const [m, l] of lots) { const geo = l.length > 1 ? mergeGeometries(l) : l[0]; geo.scale(0.001, 0.001, 0.001); const o = new THREE.Mesh(geo, m); o.position.y = y; o.castShadow = true; g.add(o); if (l.length > 1) l.forEach(q => q.dispose()); } lots.clear(); return g; },
  };
}
export const tourneMm = (profil, s = 48) => { // profil tourné ; un point doublé à chaque angle vif garde l'arête nette
  const v = profil.map(([x, y]) => new THREE.Vector2(x, y)), pts = v.flatMap((q, i) => { const p = v[i - 1], n = v[i + 1]; return p && n && Math.abs(q.clone().sub(p).angleTo(n.clone().sub(q))) > 0.6 ? [q, q.clone()] : [q]; });
  return new THREE.LatheGeometry(pts, s); };
export const heliceMm = (pas, rayon, fil, y0, y1, n = 14, rs = 6) => { // fil enroulé autour de Y, de y0 à y1
  const pts = []; for (let i = 0; i <= pas * n; i++) { const s = i / (pas * n), a = s * pas * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * rayon, y0 + (y1 - y0) * s, Math.sin(a) * rayon)); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.round(pas * n), fil, rs); };
const veines = (geo, e, vertical = false) => { const q = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < q.count; i++) uv.setXY(i, q.getX(i) * e * 0.35 + 0.3, (vertical ? q.getY(i) + q.getZ(i) * 0.4 : q.getZ(i) + q.getY(i) * 0.5) * e); return geo; }; // bois tourné : les veines traversent la pièce tout droit
let bandeChiffres = null; // 0 à 9, deux fois : la bande peinte de la roue du compte-tours (dessinée une fois)
function chiffres() {
  if (bandeChiffres) return bandeChiffres;
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1024; c.height = 64;
  g.fillStyle = '#fff3d6'; g.fillRect(0, 0, 1024, 64); g.font = '900 60px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 20; i++) { const x = (i + 0.5) * 51.2; g.fillStyle = i % 10 ? '#14202e' : '#d62f1f'; g.fillText(i % 10, x, 35); g.fillStyle = '#8a7a58'; g.fillRect((i + 1) * 51.2 - 1.5, 0, 3, 64); }
  bandeChiffres = new THREE.CanvasTexture(c); bandeChiffres.wrapS = THREE.RepeatWrapping; bandeChiffres.colorSpace = THREE.SRGBColorSpace; bandeChiffres.anisotropy = 4;
  return bandeChiffres;
}
function fabriquesDecembre() {
  const PI = Math.PI, TAU = PI * 2, cyl = (rh, rb, h, s = 20) => new THREE.CylinderGeometry(rh, rb, h, s), acier = () => mat(0xc9d0d8, { metalness: 1, roughness: 0.25 }, 'brosse'), laiton = () => mat(0xd4a83a, { metalness: 1, roughness: 0.25 });
  const tour = (n, f, a0 = 0) => { for (let i = 0; i < n; i++) { const a = a0 + (i / n) * TAU; f(a, Math.cos(a), Math.sin(a), i); } };
  const platine = (g, p, h) => { const m = finition(mat(p.couleur, { metalness: 0.9, roughness: 0.3 }, 'tourne'), p), md = montage('pointe-platine', m, h); if (md) g.add(md); else { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.0075, 0.004, 24), m); o.position.y = h - 0.002; g.add(o); } };
  return {
    // Soucoupe : une assiette de bois cerclée d'acier. Le bol porte la couronne et l'âme ; son bord s'étale SOUS la couronne (Diamètre +, Équilibre +),
    // bas et dur : il cogne le mur à plat (Rebond −) et frotte (Glisse −). Dessus du bord à plus de 8,8 mm sous l'axe de la couronne : aucune ne le touche.
    'base-soucoupe': (p, y, k) => {
      const g = new THREE.Group(), A = assembleur(g, y), bois = finition(mat(p.couleur, { metalness: 0.02, roughness: 0.42, clearcoat: 0.8 }, 'bois'), p), brun = mat(0x7b3f1d, { metalness: 0.05, roughness: 0.5 }), h = 11;
      A.poser(veines(tourneMm([[0, 0], [17, 0], [21, -1], [28, -4], [37, -6.6], [37.6, -6.4], [37.6, -4.9], [37, -4.7], [30, -3.7], [27.6, -2], [25.6, 0.8], [25.2, 5], [23.6, 8.4], [20.5, 10.4], [17.5, h], [0, h]], 56), 0.0065), bois);
      A.poser(tourneMm([[37, -6.9], [38.4, -6.9], [38.9, -6.2], [38.9, -5.2], [38.4, -4.5], [36.6, -4.5], [36.6, -4.8], [37, -6.9]], 56), acier()); // cerclage d'acier
      for (const [r, yy] of [[33.4, -4.1], [31.6, -3.85], [24.9, 6.1]]) A.poser(new THREE.TorusGeometry(r, 0.42, 6, 56), brun, 0, yy, 0, PI / 2); // filets peints
      A.finir(); rivetsNiveau(g, k, 0.0195, y + 0.0112);
      return { g, top: y + h / 1000 };
    },
    // Compte-tours : une cage à jour (deux plateaux, six colonnes) autour d'une roue à chiffres libre sur son axe. Le creux allège (Poids −, Inertie −).
    // La roue (userData.fixe) reste presque immobile pendant que la cage et son index rouge tournent autour : les chiffres se lisent en jeu.
    'base-compte-tours': (p, y, k) => {
      const g = new THREE.Group(), A = assembleur(g, y), m = finition(mat(p.couleur, { metalness: 0.6, roughness: 0.35 }, 'brosse'), p), or = laiton(), h = 15;
      A.poser(tourneMm([[0, 0], [23.6, 0], [25.2, 0.8], [25.2, 1.9], [24.6, 2.4], [0, 2.4]]), m);
      A.poser(tourneMm([[21.7, 12.5], [25, 12.5], [25.4, 13], [25.4, 14.5], [24.9, h], [21.7, h], [21.7, 12.5]]), m);
      A.poser(tourneMm([[0, 12.8], [16.4, 12.8], [16.8, 13.2], [16.8, 14.6], [16.3, h], [0, h]]), m); // moyeu : l'âme se pose dessus
      A.poser(cyl(4.6, 5, 10.6), or, 0, 7.6);
      tour(6, (a, c, s) => A.poser(cyl(1.15, 1.15, 10.4, 10), or, c * 23.4, 7.4, s * 23.4), PI / 6);
      A.poser(new THREE.ConeGeometry(1.5, 3.2, 3), mat(0xe0301e, { metalness: 0.1, roughness: 0.35, emissive: 0x7a0c04, emissiveIntensity: 0.6 }), 0, 14.75, 20.7, -PI / 2, 0, 0, 1, 1, 0.3); // index rouge, tenu par le cadre
      A.finir();
      const roue = new THREE.Group(); roue.userData.fixe = true; g.add(roue);
      const B = assembleur(roue, y), blanc = mat(0xffffff, { metalness: 0, roughness: 0.5, clearcoat: 0.4, map: chiffres(), emissive: 0x2a2418 });
      B.poser(tourneMm([[5.4, 11.1], [19.6, 11.1], [19.6, 3.6], [20.9, 3.6], [20.9, 14.1], [17.2, 14.1], [17.2, 12.4], [5.4, 12.4], [5.4, 11.1]]), acier());
      B.poser(new THREE.CylinderGeometry(21, 21, 8.4, 48, 1, true), blanc, 0, 7.9);
      const an = new THREE.RingGeometry(17.4, 20.8, 48, 1), q = an.attributes.position, uv = an.attributes.uv; // chiffres à plat, le haut vers le centre
      for (let i = 0; i < q.count; i++) uv.setXY(i, (i % 49) / 48, Math.hypot(q.getX(i), q.getY(i)) < 19 ? 1 : 0);
      B.poser(an, blanc, 0, 14.18, 0, -PI / 2);
      B.finir(); rivetsNiveau(g, k, 0.0231, y + 0.0152);
      return { g, top: y + h / 1000 };
    },
    // Hélice : quatre pales tordues en spirale, creusées de rainures profondes : elles brassent l'air au ras du plateau (Tourbillon +) et freinent (Endurance −, Glisse −)
    'pointe-helice': (p, k) => {
      const g = new THREE.Group(), m = finition(mat(0xffffff, { metalness: 0.75, roughness: 0.28, vertexColors: true, side: THREE.DoubleSide }), p), N = 72, H = 26, haut = 13.9;
      const pos = [], col = [], uv = [], idx = [], clair = new THREE.Color(p.couleur).lerp(new THREE.Color(0xffffff), 0.45), fond = new THREE.Color(p.couleur).multiplyScalar(0.28), c = new THREE.Color();
      for (let j = 0; j <= H + 1; j++) { const v = Math.min(1, j / H), yy = v * haut, R = j > H ? 6 : 0.7 + 12 * Math.pow(v, 1.12) - 1.3 * v ** 6;
        for (let i = 0; i <= N; i++) { const s = (i * 4 / N) % 1, a = (i / N - v * 0.62) * TAU, /* le maillage suit la spirale : arêtes nettes */ creux = Math.sin(PI * s) ** 0.8, r = j > H ? R : R * (1 - 0.5 * creux * Math.min(1, v * 6));
          pos.push(Math.cos(a) * r, yy, Math.sin(a) * r); uv.push(i / N, v); c.copy(clair).lerp(fond, Math.min(1, creux * 1.05)); col.push(c.r, c.g, c.b);
          if (i < N && j <= H) { const b = j * (N + 1) + i; idx.push(b, b + N + 1, b + 1, b + 1, b + N + 1, b + N + 2); } } }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      const A = assembleur(g); A.poser(geo, m); A.poser(new THREE.SphereGeometry(0.95, 12, 8), acier(), 0, 0.95); A.finir();
      platine(g, p, 0.018);
      return { g, h: 0.018 };
    },
    // Retournable : un culbuto à deux bouts, boule en bas et tige en haut, monté sur un axe dans une fourche : on le bascule d'un demi-tour et l'autre bout sert
    // (Vitalité +). Boule à 9,5 mm de l'axe, tige à 9,4 mm : la toupie garde la même hauteur et rien ne touche la platine. Montée haut (23,5 mm) : elle penche (Équilibre −)
    'pointe-retournable': (p, k) => {
      const g = new THREE.Group(), A = assembleur(g), bois = finition(mat(p.couleur, { metalness: 0.1, roughness: 0.22, clearcoat: 1 }, 'bois'), p), or = laiton(), ac = acier(), Y = 9.5;
      const boule = []; for (let i = 0; i <= 14; i++) { const a = -PI / 2 + (i / 14) * (PI * 0.79); boule.push([Math.max(0, 5.6 * Math.cos(a)), 5.6 + 5.6 * Math.sin(a)]); }
      A.poser(veines(tourneMm([...boule, [2.6, 9.9], [2.1, 11], [0, 11]], 32), 0.022, true), bois);
      A.poser(tourneMm([[0, 10.8], [1.9, 10.8], [1.6, 12], [1.6, 15.6], [2.3, 16.4], [2.4, 17.4], [1.7, 18.5], [0, 18.9]], 24), ac); // la tige, avec son propre bout arrondi
      A.poser(new THREE.TorusGeometry(5.6, 0.34, 6, 32), or, 0, 5.6, 0, PI / 2);
      A.poser(cyl(0.95, 0.95, 16.6, 14), ac, 0, Y, 0, 0, 0, PI / 2);
      for (const s of [-1, 1]) { // la fourche
        A.poser(new THREE.BoxGeometry(1.5, 10.6, 3.6), or, s * 7.3, 14.6);
        A.poser(cyl(2.3, 2.3, 1.7, 20), or, s * 7.3, Y, 0, 0, 0, PI / 2);
        A.poser(cyl(1.5, 1.5, 0.8, 6), ac, s * 8.5, Y, 0, 0, 0, PI / 2);
      }
      A.finir(); platine(g, p, 0.0235);
      return { g, h: 0.0235 };
    },
    // Masselottes : des poids de laiton au bout de bras qui pivotent sur l'anneau, chacun rappelé par un ressort. Lancés, ils s'écartent : la masse est loin de
    // l'axe (Inertie +, Endurance +), mais tout bouge (Équilibre −) et les ressorts avalent les chocs (Rebond −). Un poids de plus par niveau
    'couronne-masselottes': (p, y, k) => {
      const g = new THREE.Group(), A = assembleur(g, y), m = finition(mat(p.couleur, { metalness: 0.75, roughness: 0.35 }, 'moletage'), p), or = finition(laiton(), p), ac = acier(), noir = mat(0x23272e, { metalness: 0.8, roughness: 0.35 });
      A.poser(new THREE.TorusGeometry(34, 3.3, 10, 56), m, 0, 0, 0, PI / 2);
      const n = 3 + k, D = 0.38, dx = 47 * Math.cos(D) - 34, dz = 47 * Math.sin(D), L = Math.hypot(dx, dz), inc = Math.atan2(dz, dx);
      tour(n, a => { const pose = (geo, mm, x, yy, z, rx = 0, ry = 0, rz = 0) => { const q = new THREE.Matrix4().compose(new THREE.Vector3(x, yy, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)); geo.applyMatrix4(q); A.poser(geo, mm, 0, 0, 0, 0, -a, 0); };
        pose(cyl(1.7, 2.1, 2.6, 14), noir, 34, 4.1, 0); // pivot sur l'anneau
        pose(new THREE.BoxGeometry(L, 1.3, 2.5), ac, 34 + dx / 2, 4.9, dz / 2, 0, -inc, 0); // bras
        const px = 34 + dx, c = Math.cos(D), s = Math.sin(D);
        pose(tourneMm([[0, -5.6], [3.8, -5.6], [4.6, -4.8], [4.6, -1], [4.1, -0.6], [4.1, 0.2], [4.6, 0.6], [4.6, 3.3], [3.8, 4.1], [0, 4.1]], 22), or, px, 0, dz); // le poids
        pose(new THREE.CylinderGeometry(1.4, 1.4, 1.1, 6), noir, px, 5.9, dz);
        pose(heliceMm(4, 1.9, 0.45, 0, 5.6, 10, 5), ac, 36.9 * c, 0, 36.9 * s, 0, -D, -PI / 2); // ressort de rappel, de l'anneau au poids
      });
      A.finir(); { const mf = mat(0x2b2f36, { metalness: 0.3 }, 'tourne'), md = montage('couronne-flasque', mf, y); if (md) g.add(md); else { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.003, 40), mf); o.position.y = y; g.add(o); } }
      return { g };
    },
  };
}

// 26/12 (Louis : pièces liées au Coup de pouce) : modèles Blender (outils/blender/pieces6.py). Le doigt accroche : moletée, roue libre, dé à coudre ;
// il glisse ou force : savonnette, miroir, crampons. Ici : seulement celles qui ont leur propre matière ou une partie mobile.
function fabriquesPouce() {
  const couronneP = matiere => (p, y, k) => {
    const g = new THREE.Group(), m = finition(matiere(p), p), md = modele(p.id, m, y), f = montage('couronne-flasque', mat(0x2b2f36, { metalness: 0.3 }, 'tourne'), y);
    if (md) g.add(md); else { const t = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.0045, 12, 48), m); t.rotation.x = Math.PI / 2; t.position.y = y; g.add(t); }
    if (f) g.add(f); rivetsNiveau(g, k, 0.0285, y + 0.002); return { g };
  };
  const baseP = matiere => (p, y, k) => { const g = new THREE.Group(), m = finition(matiere(p), p), md = modele(p.id, m, y); if (md) g.add(md); else { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.014, 40), m); c.position.y = y + 0.007; g.add(c); } return { g, m, md, top: y + 0.014 }; };
  return {
    'couronne-moletee': couronneP(p => mat(p.couleur, { metalness: 0.85, roughness: 0.32 })),
    'couronne-miroir': couronneP(p => mat(p.couleur, { metalness: 1, roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.02 })), // poli miroir, aucun motif : rien n'accroche
    'ame-de': (p, y, k) => { const m = mat(p.couleur, { metalness: 0.95, roughness: 0.25, emissive: p.couleur, emissiveIntensity: 0.03 * k }), md = modele(p.id, m, y), g = new THREE.Group(); if (md) g.add(md); else { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.0067, 0.0082, 0.0114, 24), m); c.position.y = y + 0.0097; g.add(c); } return { g }; }, // métal poli : c'est l'ombre des creux qui se lit, pas la lueur
    'base-savonnette': (p, y, k) => { const r = baseP(q => mat(q.couleur, { metalness: 0, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.06, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color(0xffffff) }))(p, y, k); rivetsNiveau(r.g, k, 0.0203, y + 0.0142); return { g: r.g, top: r.top }; }, // savon mouillé
    'base-roue-libre': (p, y, k) => { // la bague crantée est libre sur ses billes : elle reste presque immobile quand la toupie tourne, on peut donc la pousser du doigt
      const nom = p.id, parts = MODELES[nom];
      if (parts && !FUSION[nom + '#bague']) { FUSION[nom + '#bague'] = fusionner(parts.filter(q => q.nom.startsWith('bague'))); FUSION[nom] = fusionner(parts.filter(q => !q.nom.startsWith('bague'))); }
      const r = baseP(q => mat(q.couleur, { metalness: 0.7, roughness: 0.3 }))(p, y, k), bague = new THREE.Group(), b = modele(nom + '#bague', mat(0xf08a24, { metalness: 0.1, roughness: 0.5, clearcoat: 0.3 }), 0);
      if (b) bague.add(b); rivetsNiveau(bague, k, 0.0228, 0.0166); bague.position.y = y; bague.userData.fixe = true; r.g.add(bague); return { g: r.g, top: r.top };
    },
  };
}

// Une seule pièce de toupie, centrée (écran d'inspection de la collection / de l'atelier)
export function creerPieceToupie(id, k = 1, skin = mesSkins.get(id)) { // skin : famille (ou rien)
  const p = PIECE[id], g = new THREE.Group();
  const part = p.slot === 'pointe' ? pointe(p, k).g : p.slot === 'base' ? base(p, 0, k).g : p.slot === 'couronne' ? couronne(p, 0, k).g : ame(p, 0, k).g;
  if (skin) habillerSkin(part, id, p.couleur, skin === true ? undefined : skin);
  g.add(part);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// 27/12 (Louis : pièces qui portent les Lames déployables) : modèles Blender (outils/blender/pieces7.py) ; les lames viennent de lamesFormes.js.
function fabriquesLames() {
  // Une partie du modèle à part (matière à elle, ou cachée en jeu) : les objets dont le nom commence par « debut »
  const separer = (nom, debut) => { const parts = MODELES[nom]; if (!parts || FUSION[nom + '#' + debut]) return; FUSION[nom + '#' + debut] = fusionner(parts.filter(q => q.nom.startsWith(debut))); FUSION[nom] = fusionner(parts.filter(q => !q.nom.startsWith(debut))); };
  const couronneL = (matiere, haut, { flasque = true, rivets = [0.0285, 0.002] } = {}) => (p, y, k) => {
    const g = new THREE.Group(), m = finition(matiere(p), p), md = modele(p.id, m, y);
    if (md) g.add(md); else { const t = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.0045, 12, 48), m); t.rotation.x = Math.PI / 2; t.position.y = y; g.add(t); }
    if (flasque) { const f = montage('couronne-flasque', mat(0x2b2f36, { metalness: 0.3 }, 'tourne'), y); if (f) g.add(f); }
    g.add(lamesRangees(p.id, y + haut)); rivetsNiveau(g, k, rivets[0], y + rivets[1]); return { g };
  };
  const socleL = (p, y, k, m, secours) => { const g = new THREE.Group(), md = modele(p.id, m, y); if (md) g.add(md); else { const c = new THREE.Mesh(secours, m); c.position.y = y + 0.007; g.add(c); } return g; };
  return {
    'couronne-canif': couronneL(p => mat(p.couleur, { metalness: 0, roughness: 0.45, clearcoat: 0.45, clearcoatRoughness: 0.2 }), 0, { flasque: false, rivets: [0.0312, 0.0056] }), // plaquettes laquées
    'couronne-eventail': couronneL(p => mat(p.couleur, { metalness: 0.05, roughness: 0.6, clearcoat: 0.2 }), 0.0036), // papier plissé
    'couronne-faucheuse': couronneL(p => mat(p.couleur, { metalness: 0.7, roughness: 0.3, emissive: p.couleur, emissiveIntensity: 0.12 }), 0.0036),
    'ame-parapluie': (p, y, k) => ({ g: socleL(p, y, k, mat(p.couleur, { metalness: 0, roughness: 0.6, clearcoat: 0.15, side: THREE.DoubleSide, emissive: p.couleur, emissiveIntensity: 0.05 + 0.04 * k }), new THREE.ConeGeometry(0.011, 0.01, 8)) }),
    'ame-libellule': (p, y, k) => {
      separer(p.id, 'aile');
      const g = socleL(p, y, k, finition(mat(p.couleur, { metalness: 0.85, roughness: 0.25, emissive: p.couleur, emissiveIntensity: 0.1 + 0.05 * k }), p), new THREE.SphereGeometry(0.004, 16, 10));
      const a = modele(p.id + '#aile', mat(0xd6fff8, { metalness: 0, roughness: 0.15, transparent: true, opacity: 0.6, side: THREE.DoubleSide, iridescence: 0.6, iridescenceIOR: 1.4, emissive: 0x4fd8c8, emissiveIntensity: 0.3 + 0.08 * k }), y); if (a) g.add(a);
      return { g };
    },
    'base-masselottes': (p, y, k) => { // les poids laissent la place, en jeu, à ceux qui filent le long des bras (physics.js)
      separer(p.id, 'poids');
      const g = socleL(p, y, k, finition(mat(p.couleur, { metalness: 0.6, roughness: 0.35 }, 'tourne'), p), new THREE.CylinderGeometry(0.025, 0.02, 0.014, 40)), b = new THREE.Group(), q = modele(p.id + '#poids', mat(0xe0a83a, { metalness: 0.9 }), 0);
      if (q) b.add(q); b.position.y = y; b.userData.lamesRangees = p.id; g.add(b); rivetsNiveau(g, k, 0.0222, y + 0.0064); return { g, top: y + 0.014 };
    },
    'base-tiroirs': (p, y, k) => { const g = socleL(p, y, k, finition(mat(p.couleur, { metalness: 0, roughness: 0.5, clearcoat: 0.7 }, 'bois'), p), new THREE.CylinderGeometry(0.025, 0.025, 0.014, 40)); rivetsNiveau(g, k, 0.0205, y + 0.0143); return { g, top: y + 0.014 }; },
  };
}

// 27/12 (Louis : « revoir les pièces que tu trouves pas assez belles ») : modèles Blender (outils/blender/pieces8.py), mêmes hauteurs et mêmes rayons au plus.
// Une âme ne brille plus tout entière (la lueur effaçait son relief) : le filet du socle garde la lueur de niveau, le reste montre sa matière.
let rampeFeu = null; // dégradé d'une langue de feu, du cœur jaune à la pointe rouge
function feu() {
  if (rampeFeu) return rampeFeu;
  const c = document.createElement('canvas'); c.width = 4; c.height = 128; const x = c.getContext('2d'), d = x.createLinearGradient(0, 0, 0, 128);
  for (const [t, q] of [[0, '#ffe98a'], [0.2, '#ffc02e'], [0.45, '#ff7d12'], [0.72, '#e2360a'], [1, '#8e1206']]) d.addColorStop(t, q);
  x.fillStyle = d; x.fillRect(0, 0, 4, 128);
  rampeFeu = new THREE.CanvasTexture(c); rampeFeu.flipY = false; rampeFeu.repeat.y = -1; rampeFeu.offset.y = 1; rampeFeu.wrapS = THREE.RepeatWrapping; rampeFeu.colorSpace = THREE.SRGBColorSpace; return rampeFeu; // glTF range v à l'envers
}
const partie = (nom, prefixe) => { // sépare d'un modèle les objets dont le nom commence par prefixe (partie mobile ou autre matière)
  if (MODELES[nom] && !FUSION[nom + '#' + prefixe]) { FUSION[nom + '#' + prefixe] = fusionner(MODELES[nom].filter(q => q.nom.startsWith(prefixe))); FUSION[nom] = fusionner(MODELES[nom].filter(q => !Object.keys(FUSION).some(c => c.startsWith(nom + '#') && q.nom.startsWith(c.slice(nom.length + 1))))); }
};
function fabriquesEmbellies() {
  const peinte = (o = {}) => mat(0xffffff, { metalness: 0.05, roughness: 0.4, vertexColors: true, ...o }), filet = (p, k) => mat(p.couleur, { emissive: p.couleur, emissiveIntensity: 0.6 + 0.3 * k });
  const anciennes = () => (UNIQUES_AVANT ||= fabriquesUniques({ mat, finition, rivetsNiveau, geoCoeur, montage }));
  const secours = (p, y, k) => p.slot === 'ame' ? ameBrut(p, y, k) : anciennes()[p.id]?.(p, y, k) || (r => { signature(p, r.g, { y0: y, y1: r.top, r: 0.026 }); return r; })(baseBrut(p, y, k));
  const secoursCouronne = (p, y, k) => { const r = couronneBrut(p, y, k); signature(p, r.g, { y, R: 0.034, modelee: r.modelee }); return r; };
  const pointeP = (corps, peau) => (p, k) => { // pointes de 18 mm
    if (!modeleCharge(p.id)) { const u = anciennes()[p.id]; if (u) return u(p, k); const r = pointeBrut(p, k); return r; }
    const g = new THREE.Group(); g.add(modele(p.id, finition(corps(p), p), 0, peau ? finition(peau(p), p) : null)); return { g, h: 0.018 };
  };
  const amePeinte = (peau, corps) => (p, y, k) => {
    const nom = p.id; if (!modeleCharge(nom)) return secours(p, y, k); partie(nom, 'filet');
    const g = new THREE.Group(), pe = finition(peinte(peau), p); g.add(modele(nom, corps ? corps(p, k) : pe, y, pe), modele(nom + '#filet', filet(p, k), y)); return { g };
  };
  return {
    'ame-flamme': (p, y, k) => {
      const nom = p.id; if (!modeleCharge(nom)) return secours(p, y, k); partie(nom, 'filet');
      const g = new THREE.Group(), t = feu(), feuM = finition(mat(0xffffff, { map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.42 + 0.06 * k, metalness: 0, roughness: 0.35, clearcoat: 0.5 }), p);
      feuM.userData.pulse = { base: 0.62 + 0.06 * k, vit: 7 }; // le feu vacille en jeu
      g.add(modele(nom, feuM, y, peinte({ roughness: 0.9, clearcoat: 0 })), modele(nom + '#filet', filet(p, k), y)); return { g };
    },
    'ame-sangsue': (p, y, k) => {
      if (!modeleCharge(p.id)) return secours(p, y, k);
      const g = new THREE.Group(); g.add(modele(p.id, filet(p, k), y, finition(peinte({ metalness: 0, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, emissive: p.couleur, emissiveIntensity: 0.02 * k }), p))); return { g }; // peau mouillée
    },
    // Âmes peintes : le filet du socle à la lueur du niveau, le reste dans sa matière
    'ame-avare': amePeinte({ roughness: 0.62, clearcoat: 0.15 }),
    'ame-trefle': amePeinte({ roughness: 0.42, clearcoat: 0.4, side: THREE.DoubleSide }),
    'ame-cyclone': amePeinte({ roughness: 0.55, clearcoat: 0.3, side: THREE.DoubleSide }),
    'ame-meute': amePeinte({ roughness: 0.7, clearcoat: 0 }),
    'ame-miel': amePeinte({ roughness: 0.45, clearcoat: 0.6 }, (p, k) => mat(0xf0980c, { metalness: 0, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.04, emissive: 0xb85a00, emissiveIntensity: 0.32 + 0.04 * k })), // miel : lisse, ambré, un peu éclairé de l'intérieur
    'ame-coeur': (p, y, k) => {
      const nom = p.id; if (!modeleCharge(nom)) return secours(p, y, k); partie(nom, 'filet'); partie(nom, 'battant');
      const g = new THREE.Group(), vif = finition(mat(0xe0203c, { metalness: 0.05, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05, emissive: 0xa00820, emissiveIntensity: 0.12 + 0.05 * k }), p), bat = new THREE.Group(), b = modele(nom + '#battant', vif, 0);
      vif.userData.pulse = { base: 0.25 + 0.07 * k, vit: 7 }; b.position.y = -0.0107; bat.position.y = y + 0.0107; bat.add(b); bat.userData.bat = true;
      g.add(modele(nom, vif, y), modele(nom + '#filet', filet(p, k), y), bat); return { g };
    },
    'base-coffre': (p, y, k) => {
      if (!modeleCharge(p.id)) return secours(p, y, k);
      const g = new THREE.Group(); g.add(modele(p.id, finition(mat(p.couleur, { metalness: 0.75, roughness: 0.38, clearcoat: 0.5 }, 'martele'), p), y));
      rivetsNiveau(g, k, 0.0232, y + 0.0164); return { g, top: y + 0.017 };
    },
    'base-pendule': (p, y, k) => {
      const nom = p.id; if (!modeleCharge(nom)) return secours(p, y, k); partie(nom, 'balancier');
      const g = new THREE.Group(), m = finition(mat(p.couleur, { metalness: 0.45, roughness: 0.28, clearcoat: 1 }), p); g.add(modele(nom, m, y));
      const b = new THREE.Group(), l = modele(nom + '#balancier', m, 0); l.position.set(0, -0.0146, -0.013); b.position.set(0, y + 0.0146, 0.013); b.add(l); b.userData.balancier = true; g.add(b); // il se balance autour de sa potence
      rivetsNiveau(g, k, 0.0222, y + 0.0178); return { g, top: y + 0.018 };
    },
    'base-gyro': (p, y, k) => {
      const nom = p.id; if (!modeleCharge(nom) || !MODELES[nom].some(q => q.nom.startsWith('volant'))) return secours(p, y, k); partie(nom, 'cardan'); partie(nom, 'volant');
      const g = new THREE.Group(), m = finition(mat(p.couleur, { metalness: 0.6, roughness: 0.32, clearcoat: 0.8 }, 'brosse'), p); g.add(modele(nom, m, y));
      const inc = new THREE.Group(), v = new THREE.Group(), l = modele(nom + '#volant', m, 0); inc.position.y = y + 0.0071; inc.rotation.x = 0.13; // le cardan penche autour de ses pivots, le volant garde son axe
      l.rotation.x = -Math.PI / 2; v.rotation.x = Math.PI / 2; v.add(l); v.userData.gyro = true; inc.add(modele(nom + '#cardan', m, 0), v); g.add(inc); // le jeu fait tourner z, l'axe du volant
      rivetsNiveau(g, k, 0.0229, y + 0.0143); return { g, top: y + 0.014 };
    },
    'couronne-ailettes': (p, y, k) => {
      const nom = p.id; if (!modeleCharge(nom)) return secoursCouronne(p, y, k); partie(nom, 'pale');
      const g = new THREE.Group(), n = 10 + 2 * k, src = FUSION[nom + '#pale'][0], cle = nom + '#pales' + n;
      if (!FUSION[cle]) FUSION[cle] = [{ ...src, geo: mergeGeometries(Array.from({ length: n }, (_, i) => src.geo.clone().rotateY(i / n * Math.PI * 2))) }];
      const m = finition(mat(p.couleur, { metalness: 0.4, roughness: 0.3, clearcoat: 0.8 }), p); g.add(modele(nom, m, y), modele(cle, m, y, finition(peinte({ metalness: 0.55, roughness: 0.25, clearcoat: 0.8 }), p)));
      { const f = montage('couronne-flasque', mat(0x2b2f36, { metalness: 0.3 }, 'tourne'), y); if (f) g.add(f); } rivetsNiveau(g, k, 0.0292, y + 0.0036); return { g };
    },
    'pointe-patin': pointeP(p => mat(p.couleur, { metalness: 0.05, roughness: 0.42, clearcoat: 0.5 }), () => peinte({ metalness: 0.35, roughness: 0.22, clearcoat: 1 })),
    'pointe-ventouse': pointeP(p => mat(p.couleur, { metalness: 0.7, roughness: 0.35 }), () => peinte({ metalness: 0, roughness: 0.38, clearcoat: 0.6 })),
    'base-coeur': (p, y, k) => {
      const nom = p.id; if (!modeleCharge(nom)) return secours(p, y, k); partie(nom, 'battant');
      const g = new THREE.Group(); g.add(modele(nom, finition(mat(p.couleur, { metalness: 0.35, roughness: 0.3, clearcoat: 1 }), p), y));
      const vif = mat(0xe8233f, { metalness: 0.05, roughness: 0.2, clearcoat: 1, emissive: 0xc00a24, emissiveIntensity: 0.35 + 0.08 * k }), b = modele(nom + '#battant', vif, 0), bat = new THREE.Group();
      vif.userData.pulse = { base: 0.5 + 0.1 * k, vit: 4 }; b.position.y = -0.0093; bat.position.y = y + 0.0093; bat.add(b); bat.userData.bat = true; g.add(bat); // il bat autour de son milieu
      rivetsNiveau(g, k, 0.0232, y + 0.0172); return { g, top: y + 0.017 };
    },
  };
}
let UNIQUES_AVANT = null;
