// Contrôle d'emboîtement des pièces de toupie (18/12, étape 3 : « les pièces se chevauchent »).
// À lancer DANS l'onglet du jeu (modèles chargés), console :
//   const C = await import('/outils/emboitement/controle.mjs?' + Date.now()); const r = await C.controler(); r.resume
// Méthode : chaque pièce est posée à sa vraie place (creerToupie), puis « voxelisée » en colonnes verticales de 0,4 mm :
// dans chaque colonne, les traversées des triangles donnent des intervalles pleins (règle de parité ; maillage ouvert = coque de 0,3 mm).
// Le chevauchement de deux pièces = volume commun de leurs intervalles (mm³), en ignorant les simples contacts (< 0,3 mm d'épaisseur).
// Les recouvrements de montage sont mesurés aussi. Les volumes restent des indices à vérifier visuellement.
// Limites : les coques ouvertes, les objets fusionnés dans un même maillage et l'animation entre deux poses
// peuvent masquer des intersections. Le seuil (1 mm³ par défaut) s'applique aux chiffres arrondis.
const P = s => new URL(s, location.href).href;
const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports;
const THREE = await import(P(im['three']));
const TM = await import(P(im['./src/topMesh.js']));
const { PIECES, PIECE, nivMaxPiece } = await import(P(im['./src/data/pieces.js']));

const PAS = 0.0004, CONTACT = 0.0003, COQUE = 0.00015;
const estDisque = m => m.geometry?.type === 'CylinderGeometry' && Math.abs(m.geometry.parameters.radiusTop - 0.034) < 1e-6 && Math.abs(m.geometry.parameters.height - 0.003) < 1e-6;

function voxeliser(groupe, filtre = () => true) { // → Map(colonne → [[y0,y1],…] fusionnés)
  const cols = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  groupe.updateWorldMatrix(true, true);
  groupe.traverseVisible(m => {
    if (!m.isMesh || !m.visible || !filtre(m)) return;
    const g = m.geometry, pos = g.attributes.position, idx = g.index, n = idx ? idx.count : pos.count, trav = new Map();
    for (let t = 0; t < n; t += 3) {
      const i0 = idx ? idx.getX(t) : t, i1 = idx ? idx.getX(t + 1) : t + 1, i2 = idx ? idx.getX(t + 2) : t + 2;
      a.fromBufferAttribute(pos, i0).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(pos, i1).applyMatrix4(m.matrixWorld); c.fromBufferAttribute(pos, i2).applyMatrix4(m.matrixWorld);
      const den = (b.z - c.z) * (a.x - c.x) + (c.x - b.x) * (a.z - c.z); if (Math.abs(den) < 1e-14) continue;
      const x0 = Math.ceil(Math.min(a.x, b.x, c.x) / PAS - 0.5), x1 = Math.floor(Math.max(a.x, b.x, c.x) / PAS - 0.5);
      const z0 = Math.ceil(Math.min(a.z, b.z, c.z) / PAS - 0.5), z1 = Math.floor(Math.max(a.z, b.z, c.z) / PAS - 0.5);
      for (let i = x0; i <= x1; i++) for (let k = z0; k <= z1; k++) {
        const px = (i + 0.5) * PAS, pz = (k + 0.5) * PAS;
        const l1 = ((b.z - c.z) * (px - c.x) + (c.x - b.x) * (pz - c.z)) / den, l2 = ((c.z - a.z) * (px - c.x) + (a.x - c.x) * (pz - c.z)) / den, l3 = 1 - l1 - l2;
        if (l1 < 0 || l2 < 0 || l3 < 0) continue;
        const cle = i * 100000 + k; let L = trav.get(cle); if (!L) trav.set(cle, L = []); L.push(l1 * a.y + l2 * b.y + l3 * c.y);
      }
    }
    for (const [cle, L] of trav) {
      L.sort((p, q) => p - q); const ys = L.filter((y, j) => j === 0 || y - L[j - 1] > 1e-7); // traversées en double (arête partagée)
      let iv = cols.get(cle); if (!iv) cols.set(cle, iv = []);
      if (ys.length % 2 === 0) for (let j = 0; j < ys.length; j += 2) iv.push([ys[j], ys[j + 1]]);
      else for (const y of ys) iv.push([y - COQUE, y + COQUE]); // maillage ouvert : coque mince
    }
  });
  return fusionnerColonnes(cols);
}
function fusionnerColonnes(cols) {
  for (const [cle, iv] of cols) { iv.sort((p, q) => p[0] - q[0]); const f = [iv[0].slice()]; for (const s of iv.slice(1)) { const d = f[f.length - 1]; if (s[0] <= d[1]) d[1] = Math.max(d[1], s[1]); else f.push(s.slice()); } cols.set(cle, f); }
  return cols;
}
function commun(A, B) { // mm³ et hauteur des colonnes concernées
  let vol = 0, ymin = Infinity, ymax = -Infinity, rmax = 0;
  const [p, q] = A.size < B.size ? [A, B] : [B, A];
  for (const [cle, ia] of p) { const ib = q.get(cle); if (!ib) continue;
    for (const s of ia) for (const t of ib) { const e = Math.min(s[1], t[1]) - Math.max(s[0], t[0]); if (e > CONTACT) { vol += e;
      ymin = Math.min(ymin, Math.max(s[0], t[0])); ymax = Math.max(ymax, Math.min(s[1], t[1]));
      const i = Math.round(cle / 100000), k = cle - i * 100000; rmax = Math.max(rmax, Math.hypot((i + 0.5) * PAS, (k + 0.5) * PAS)); } } }
  const mm = 1000; return { mm3: Math.round(vol * PAS * PAS * 1e9 * 10) / 10, y: ymin < Infinity ? [Math.round(ymin * mm * 10) / 10, Math.round(ymax * mm * 10) / 10] : null, rMaxMm: Math.round(rmax * mm * 10) / 10 };
}
const DEF = { pointe: 'pointe-standard', base: 'base-standard', couronne: 'couronne-standard', ame: 'ame-vide' };
const SLOTS = Object.keys(DEF);
const PAIRES = SLOTS.flatMap((a, i) => SLOTS.slice(i + 1).map(b => [a, b]));
const CAS_MOBILES = [
  { base: 'base-gyro', couronne: 'couronne-roulement', ame: 'ame-boussole', pointe: 'pointe-bille' },
  { base: 'base-pendule', couronne: 'couronne-lames', ame: 'ame-coeur', pointe: 'pointe-ressort' },
  { base: 'base-ressorts', couronne: 'couronne-ailettes', ame: 'ame-cyclone' },
  { base: 'base-coffre', couronne: 'couronne-bobinee', ame: 'ame-dragon' },
  { base: 'base-tresor', couronne: 'couronne-broyeuse', ame: 'ame-araignee' },
];

function configurations(exhaustif) {
  const par = slot => PIECES.filter(p => p.slot === slot).map(p => p.id);
  if (exhaustif) return PAIRES.flatMap(([a, b]) =>
    par(a).flatMap(ia => par(b).map(ib => ({ [a]: ia, [b]: ib }))));
  return [...CAS_MOBILES, ...SLOTS.flatMap(slot => par(slot).map(id => ({ [slot]: id })))];
}

function poser(t, age) {
  if (age === null) return; // pose à la création, avant le premier tick
  t.rotor.traverse(o => {
    const d = o.userData;
    // Transforms relatifs de physics.js, dans le repère du rotor.
    if (d.gyro) o.rotation.z += age * 9;
    if (d.fixe) o.rotation.y = -age * 9 * 0.97; // phase du rotor choisie pour échantillonner le roulement
    if (d.balancier) o.rotation.z = Math.sin(age * 5) * 0.5;
    if (d.ondule != null) o.rotation.x = Math.PI / 2 + Math.sin(age * 6 + d.ondule) * 0.25;
    if (d.bat) o.scale.setScalar(1 + 0.12 * Math.max(0, Math.sin(age * 7)) ** 8);
  });
}

function union(elements) {
  const cols = new Map();
  for (const { voxels } of elements) for (const [cle, iv] of voxels) {
    if (!cols.has(cle)) cols.set(cle, []);
    cols.get(cle).push(...iv);
  }
  return fusionnerColonnes(cols);
}

function maillages(groupe) {
  const out = [];
  groupe.traverseVisible(m => {
    if (!m.isMesh) return;
    const chemin = [];
    let mobile = false;
    for (let o = m; o !== groupe; o = o.parent) {
      chemin.unshift(o.parent.children.indexOf(o));
      const d = o.userData;
      mobile ||= !!(d.gyro || d.fixe || d.balancier || d.ondule != null || d.bat);
    }
    const source = estDisque(m) ? 'disque' : m.userData.geoPartagee ? 'glb' : 'js';
    const forme = m.geometry.type;
    const rivet = forme === 'SphereGeometry' && m.geometry.parameters.radius === 0.0022 && m.scale.y === 0.6;
    out.push({ m, nom: `${chemin.join('.')}: ${m.name || (rivet ? 'rivet' : forme)}`, source, mobile });
  });
  return out;
}

function intersection(a, b) {
  if (!a.boite.intersectsBox(b.boite)) return { mm3: 0 };
  a.voxels ??= voxeliser(a.m, m => m === a.m);
  b.voxels ??= voxeliser(b.m, m => m === b.m);
  return commun(a.voxels, b.voxels);
}

// « cas » accepte des équipements partiels. « phases » contient l'âge en secondes, ou null pour la pose initiale.
// Sans « cas », quadrillage des pièces sur montage standard et balayage de poses pour les cas mixtes.
// « exhaustif » croise les pièces par paires sur montage standard (beaucoup plus lent).
export async function controler({ seuil = 1, niveaux = [1, 3, 5], slots = null, cas = null,
  phases = null, exhaustif = false, interne = true } = {}) {
  await TM.chargerModeles();
  const liste = cas ?? configurations(exhaustif);
  const paires = PAIRES.filter(([a, b]) => !slots || slots.includes(a + '×' + b));
  const res = [], internes = [], disques = [], mesures = new Set();
  for (const config of liste) for (const niveau of niveaux) {
    const eq = { ...DEF, ...config };
    const niv = Object.fromEntries(SLOTS.map(s => {
      if (PIECE[eq[s]]?.slot !== s) throw new Error(`Pièce invalide pour ${s} : ${eq[s]}`);
      const k = typeof niveau === 'number' ? niveau : (niveau[eq[s]] ?? niveau[s] ?? 1);
      return [eq[s], Math.min(nivMaxPiece(PIECE[eq[s]]), Math.max(1, k))];
    }));
    const poses = phases ?? (CAS_MOBILES.includes(config) ? [null, 0, 0.15, 0.31, 0.63] : [null]);
    for (const age of poses) {
      const cle = JSON.stringify([eq, niv, age]);
      if (mesures.has(cle)) continue;
      mesures.add(cle);
      const t = TM.creerToupie(eq, niv, new Map());
      try {
        poser(t, age);
        t.racine.updateMatrixWorld(true);
        const info = { eq, niv, age };
        const groupes = Object.fromEntries(SLOTS.map(s => [s, maillages(t.parts[s])]));
        for (const s of SLOTS) for (const e of groupes[s]) e.boite = new THREE.Box3().setFromObject(e.m);
        for (const [sa, sb] of paires) {
          const groupesSource = new Map(), touches = [];
          for (const a of groupes[sa]) for (const b of groupes[sb]) {
            const r = intersection(a, b);
            if (!r.mm3) continue;
            const source = [a.source, b.source].join('×');
            if (!groupesSource.has(source)) groupesSource.set(source, [new Set(), new Set()]);
            const [ga, gb] = groupesSource.get(source);
            ga.add(a); gb.add(b);
            if (r.mm3 >= seuil) touches.push({ a: a.nom, b: b.nom, source, mobile: a.mobile || b.mobile, ...r });
          }
          for (const [source, [ga, gb]] of groupesSource) {
            const r = commun(union(ga), union(gb));
            if (r.mm3 < seuil) continue;
            const ligne = { ...info, paire: sa + '×' + sb, a: eq[sa], b: eq[sb], source, ...r,
              maillages: touches.filter(t => t.source === source).sort((a, b) => b.mm3 - a.mm3) };
            (source.includes('disque') ? disques : res).push(ligne);
          }
        }
        if (interne) for (const s of SLOTS) {
          const elements = groupes[s];
          for (let i = 0; i < elements.length; i++) for (let j = i + 1; j < elements.length; j++) {
            const a = elements[i], b = elements[j], r = intersection(a, b);
            if (r.mm3 >= seuil) internes.push({ ...info, slot: s, id: eq[s], a: a.nom, b: b.nom,
              source: [a.source, b.source].join('×'), mobile: a.mobile || b.mobile, ...r });
          }
        }
      } finally {
        TM.libererToupie(t);
      }
    }
  }
  for (const lignes of [res, internes, disques]) lignes.sort((a, b) => b.mm3 - a.mm3);
  const resume = { poses: mesures.size, paires: res.length, internes: internes.length, disques: disques.length };
  return { resume, res, internes, disques };
}

// Gabarit de chaque pièce dans une toupie standard : ce qui DÉPASSE de sa place (mm), et d'où ça vient (modèle .glb ou code).
// pointe : au-dessus de son haut h (entre dans la base) ; base : au-dessus de son haut (entre dans l'âme), rayon dans la bande de la couronne ;
// couronne : rayon intérieur (hors disque de liaison) dans la bande de la base ; âme : en dessous du haut de la base.
export async function gabarits() {
  await TM.chargerModeles();
  const v = new THREE.Vector3(), out = [];
  const ext = (g, f) => { const r = { glb: { ymin: Infinity, ymax: -Infinity, rmax: 0 }, js: { ymin: Infinity, ymax: -Infinity, rmax: 0 } }; g.updateWorldMatrix(true, true);
    g.traverse(m => { if (!m.isMesh || !m.visible || estDisque(m)) return; const k = m.userData.geoPartagee ? 'glb' : 'js', p = m.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if (f && !f(v)) continue; const e = r[k]; e.ymin = Math.min(e.ymin, v.y); e.ymax = Math.max(e.ymax, v.y); e.rmax = Math.max(e.rmax, Math.hypot(v.x, v.z)); } }); return r; };
  const mm = x => Number.isFinite(x) ? Math.round(x * 10000) / 10 : null;
  for (const p of PIECES.filter(p => ['pointe', 'base', 'couronne', 'ame'].includes(p.slot))) {
    const t = TM.creerToupie({ ...DEF, [p.slot]: p.id }), g = t.parts[p.slot], pt = t.parts.pointe, w = new THREE.Vector3();
    // repères : haut de la pointe = bas de la base ; haut de la base = y de l'âme ; hauteur de la couronne = y de son groupe/disque
    t.parts.ame.updateWorldMatrix(true, true); const yAme = t.parts.ame.children[0] ? t.parts.ame.children[0].getWorldPosition(w).y : 0;
    const e = ext(g), eb = ext(t.parts.base);
    const L = { id: p.id, slot: p.slot };
    if (p.slot === 'ame') { L.ameSousHautBaseMm = { glb: mm(yAme - e.glb.ymin), js: mm(yAme - e.js.ymin) }; }
    if (p.slot === 'base') { L.depasseHautMm = { glb: mm(e.glb.ymax - yAme), js: mm(e.js.ymax - yAme) }; L.rayonMaxMm = { glb: mm(e.glb.rmax), js: mm(e.js.rmax) }; }
    if (p.slot === 'couronne') { const eb2 = ext(t.parts.base); const y0 = Math.min(eb2.glb.ymin, eb2.js.ymin), y1 = Math.max(eb2.glb.ymax, eb2.js.ymax); let rmin = { glb: Infinity, js: Infinity };
      g.traverse(m => { if (!m.isMesh || estDisque(m)) return; const k = m.userData.geoPartagee ? 'glb' : 'js', q = m.geometry.attributes.position; for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i).applyMatrix4(m.matrixWorld); if (v.y > y0 && v.y < y1) rmin[k] = Math.min(rmin[k], Math.hypot(v.x, v.z)); } });
      L.rayonInterieurMm = { glb: mm(rmin.glb), js: mm(rmin.js) }; L.hauteurMm = [mm(Math.min(e.glb.ymin, e.js.ymin)), mm(Math.max(e.glb.ymax, e.js.ymax))]; }
    if (p.slot === 'pointe') { const yb = Math.min(eb.glb.ymin, eb.js.ymin); L.entreDansBaseMm = { glb: mm(e.glb.ymax - yb), js: mm(e.js.ymax - yb) }; }
    out.push(L); TM.libererToupie(t);
  }
  return out;
}
