// Contrôle d'emboîtement des pièces de toupie (18/12, étape 3 : « les pièces se chevauchent »).
// À lancer DANS l'onglet du jeu (modèles chargés), console :
//   const C = await import('/outils/emboitement/controle.mjs?' + Date.now()); const r = await C.controler(); r.resume
// Méthode : chaque pièce est posée à sa vraie place (creerToupie), puis « voxelisée » en colonnes verticales de 0,4 mm :
// dans chaque colonne, les traversées des triangles donnent des intervalles pleins (règle de parité ; maillage ouvert = coque de 0,3 mm).
// Le chevauchement de deux pièces = volume commun de leurs intervalles (mm³), en ignorant les simples contacts (< 0,3 mm d'épaisseur).
// Le disque de liaison de la couronne (CylinderGeometry r 0,034, h 0,003), qui sert de montage, est compté à part (« disque »).
const P = s => new URL(s, location.href).href;
const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports;
const THREE = await import(P(im['three']));
const TM = await import(P(im['./src/topMesh.js']));
const { PIECES } = await import(P(im['./src/data/pieces.js']));

const PAS = 0.0004, CONTACT = 0.0003, COQUE = 0.00015;
const estDisque = m => m.geometry?.type === 'CylinderGeometry' && Math.abs(m.geometry.parameters.radiusTop - 0.034) < 1e-6 && Math.abs(m.geometry.parameters.height - 0.003) < 1e-6;

function voxeliser(groupe, filtre = () => true) { // → Map(colonne → [[y0,y1],…] fusionnés)
  const cols = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  groupe.updateWorldMatrix(true, true);
  groupe.traverse(m => {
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
const cache = new Map();
function vox(id, g, ref, filtre, suffixe = '') {
  const b = new THREE.Box3().setFromObject(g); const cle = id + suffixe + '@' + Math.round(b.min.y * 1e5) + ':' + Math.round(b.max.y * 1e5); // (la position du groupe ne suffit pas : les pièces sont posées à l'intérieur)
  if (!cache.has(cle)) cache.set(cle, voxeliser(g, filtre)); return cache.get(cle);
}
const DEF = { pointe: 'pointe-standard', base: 'base-standard', couronne: 'couronne-standard', ame: 'ame-vide' };
export async function controler({ seuil = 1, slots = null } = {}) {
  await TM.chargerModeles();
  const par = s => PIECES.filter(p => p.slot === s).map(p => p.id);
  const paires = [['pointe', 'base'], ['base', 'couronne'], ['base', 'ame'], ['couronne', 'ame']].filter(([a, b]) => !slots || slots.includes(a + '×' + b));
  const res = [], disques = [];
  for (const [sa, sb] of paires) {
    for (const ia of par(sa)) for (const ib of par(sb)) {
      const eq = { ...DEF, [sa]: ia, [sb]: ib };
      if (sa === 'couronne') for (const b of par('base')) { eq.base = b; break; } // couronne×âme : base standard (hauteur la plus courante)
      const t = TM.creerToupie(eq);
      const A = vox(ia, t.parts[sa], t.parts[sa], m => !estDisque(m), '|' + (sa === 'couronne' ? eq.base : '')), B = vox(ib, t.parts[sb], t.parts[sb], m => !estDisque(m));
      const r = commun(A, B);
      if (r.mm3 >= seuil) { // provenance : maillages du modèle Blender (.glb, userData.geoPartagee) ou construits par le code (topMesh.js, piecesUniques.js)
        const sA = '|' + (sa === 'couronne' ? eq.base : ''), glb = m => !estDisque(m) && !!m.userData.geoPartagee, js = m => !estDisque(m) && !m.userData.geoPartagee;
        const Ag = vox(ia, t.parts[sa], t.parts[sa], glb, sA + 'g'), Aj = vox(ia, t.parts[sa], t.parts[sa], js, sA + 'j'), Bg = vox(ib, t.parts[sb], t.parts[sb], glb, 'g'), Bj = vox(ib, t.parts[sb], t.parts[sb], js, 'j');
        r.prov = { gg: commun(Ag, Bg).mm3, gj: commun(Ag, Bj).mm3, jg: commun(Aj, Bg).mm3, jj: commun(Aj, Bj).mm3 };
        res.push({ paire: sa + '×' + sb, a: ia, b: ib, ...r }); }
      if (sa === 'base' && sb === 'couronne') { const D = vox(ib, t.parts[sb], t.parts[sb], estDisque, '|disque'), rd = commun(A, D); if (rd.mm3 >= seuil) disques.push({ base: ia, couronne: ib, ...rd }); }
      TM.libererToupie(t);
    }
  }
  res.sort((p, q) => q.mm3 - p.mm3);
  const parPiece = {}; for (const r of res) for (const id of [r.a, r.b]) { const e = parPiece[id] ||= { n: 0, max: 0, avec: [] }; e.n++; e.max = Math.max(e.max, r.mm3); if (e.avec.length < 6) e.avec.push((id === r.a ? r.b : r.a) + ' ' + r.mm3); }
  const resume = { paires: res.length, parType: Object.fromEntries(paires.map(([a, b]) => [a + '×' + b, res.filter(r => r.paire === a + '×' + b).length])), pires: res.slice(0, 25).map(r => `${r.a} × ${r.b} : ${r.mm3} mm³ (y ${r.y}, r≤${r.rMaxMm} mm)`) };
  return { resume, res, parPiece, disques };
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
