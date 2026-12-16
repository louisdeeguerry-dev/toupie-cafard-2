// Ambiance des bureaux (16/12, Louis : « une grosse refonte graphique des éléments de décor, le bureau, les petits objets à côté…
// que les gens se sentent bien sur le jeu »). Petits objets procéduraux posés dans la bande VISIBLE autour de l'arène
// (côtés et haut, jamais sur le rail du lanceur en bas) + particules d'ambiance animées par bureau : poussière dans la lumière,
// vapeur, bulles, braises, fumée, étincelles de sucre, étoiles. Formes provisoires : à remplacer par des modèles Blender (ETAT.md).
import * as THREE from 'three';

const groupes = {}; let actif = null, scene = null;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, ...o });
const poser = (g, mesh, x, y, z, ry = 0) => { mesh.position.set(x, y, z); mesh.rotation.y = ry; mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh); return mesh; };
// Rond doux pour les particules (dessiné une fois)
const rond = (() => { let t = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(0.4, 'rgba(255,255,255,.55)'); d.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = d; g.fillRect(0, 0, 64, 64); t = new THREE.CanvasTexture(c); return t; }; })();
// Nuage de particules : n points dans une boîte, chacun avec vitesse et phase ; mouvement décrit par f(p, dt, t)
function nuage(g, n, couleur, taille, boite, { additif = true, opacite = 0.7, maj }) {
  const pos = new Float32Array(n * 3), etat = [];
  const tirer = (i, partout = true) => { const [x0, x1, y0, y1, z0, z1] = boite;
    pos[i * 3] = x0 + Math.random() * (x1 - x0); pos[i * 3 + 1] = partout ? y0 + Math.random() * (y1 - y0) : y0; pos[i * 3 + 2] = z0 + Math.random() * (z1 - z0);
    etat[i] = { v: 0.5 + Math.random(), ph: Math.random() * 7 }; };
  for (let i = 0; i < n; i++) tirer(i);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  // Points RONDS et doux (shader) : la texture ronde d'un PointsMaterial donnait des carrés sur certaines cartes graphiques
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: additif ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { couleur: { value: new THREE.Color(couleur) }, opacite: { value: opacite }, taille: { value: taille * 0.9 }, echelle: { value: 400 } },
    vertexShader: 'uniform float taille, echelle; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = taille * echelle / -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 couleur; uniform float opacite; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard; gl_FragColor = vec4(couleur, opacite * pow(1.0 - d, 1.6)); }' });
  m.userData.points = true;
  const p = new THREE.Points(geo, m); p.frustumCulled = false; g.add(p);
  p.userData.maj = (dt, t) => { for (let i = 0; i < n; i++) { if (maj(pos, i, etat[i], dt, t, boite)) tirer(i, false); } geo.attributes.position.needsUpdate = true; };
  return p;
}
// Mouvements types
const flotte = (pos, i, e, dt, t) => { pos[i * 3] += Math.sin(t * 0.3 + e.ph) * 0.004 * dt; pos[i * 3 + 1] += Math.sin(t * 0.5 + e.ph * 2) * 0.006 * dt; pos[i * 3 + 2] += Math.cos(t * 0.27 + e.ph) * 0.004 * dt; return false; };
const monte = vitesse => (pos, i, e, dt, t, b) => { pos[i * 3 + 1] += vitesse * e.v * dt; pos[i * 3] += Math.sin(t * 2 + e.ph) * 0.02 * dt; return pos[i * 3 + 1] > b[3]; };

const BUREAUX = {
  bois: g => { // bureau d'écolier : pot à crayons, carnet, gomme, post-it, plante qui ondule ; poussière dorée dans la lampe
    const pot = poser(g, new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.13, 20, 1, true), mat(0x3a6b8c, { side: THREE.DoubleSide })), -0.8, 0.065, -0.38);
    poser(g, new THREE.Mesh(new THREE.CircleGeometry(0.055, 20), mat(0x2b4f68)), -0.8, 0.004, -0.38).rotation.x = -Math.PI / 2; void pot;
    [0xe74c3c, 0xf1c40f, 0x27ae60, 0x2980b9, 0x8e44ad].forEach((c, i) => { const cr = new THREE.Group();
      cr.add(new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.2, 6), mat(c)));
      const pointe = new THREE.Mesh(new THREE.ConeGeometry(0.007, 0.022, 6), mat(0xf3d6a4)); pointe.position.y = 0.111; cr.add(pointe);
      const mine = new THREE.Mesh(new THREE.ConeGeometry(0.0025, 0.008, 6), mat(c)); mine.position.y = 0.124; cr.add(mine);
      cr.rotation.set((Math.random() - 0.5) * 0.35, 0, (Math.random() - 0.5) * 0.35); poser(g, cr, -0.8 + Math.cos(i * 1.3) * 0.025, 0.12, -0.38 + Math.sin(i * 1.3) * 0.025); });
    const carnet = new THREE.Group(); // carnet : couverture, tranche de pages, élastique
    carnet.add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.018, 0.27), mat(0xc0392b, { roughness: 0.8 })));
    const pages = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.014, 0.262), mat(0xfaf3e0, { roughness: 0.9 })); pages.position.set(0.006, 0.001, 0); carnet.add(pages);
    const elast = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.021, 0.272), mat(0x1a1a1a)); elast.position.x = 0.07; carnet.add(elast);
    poser(g, carnet, 0.8, 0.009, -0.05, 0.35);
    poser(g, new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.035), mat(0xff8fab, { roughness: 0.9 })), 0.8, 0.01, 0.3, 0.6); // gomme
    const bleu = poser(g, new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.021, 0.036), mat(0x4a90d9, { roughness: 0.9 })), 0.8, 0.0105, 0.3, 0.6); bleu.position.x += 0.04; bleu.position.z -= 0.03;
    [[0xfff176, -0.82, 0.18, 0.2], [0x81d4fa, -0.86, 0.26, -0.3]].forEach(([c, x, z, r], i) => poser(g, new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.002, 0.09), mat(c, { roughness: 0.95 })), x, 0.001 + i * 0.002, z, r));
    const plante = new THREE.Group(); // plante grasse en pot de terre cuite : ses feuilles ondulent doucement
    plante.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.08, 18), mat(0xc4683a, { roughness: 0.9 })));
    const terre = new THREE.Mesh(new THREE.CircleGeometry(0.056, 18), mat(0x3b2a1e)); terre.rotation.x = -Math.PI / 2; terre.position.y = 0.038; plante.add(terre);
    for (let i = 0; i < 7; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), mat(i % 2 ? 0x4caf50 : 0x66bb6a, { roughness: 0.6 })); f.scale.set(0.5, 1.6, 0.25);
      const a = (i / 7) * Math.PI * 2; f.position.set(Math.cos(a) * 0.022, 0.08, Math.sin(a) * 0.022); f.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); f.userData.feuille = a; plante.add(f); }
    poser(g, plante, 0.78, 0.04, -0.42);
    nuage(g, 90, 0xffe2a8, 0.012, [-0.85, 0.85, 0.05, 0.6, -0.7, 0.4], { opacite: 0.55, maj: flotte });
  },
  cuisine: g => { // vapeur au-dessus de la poêle, bouilloire, torchon
    nuage(g, 40, 0xffffff, 0.06, [-1.05, -0.85, 0.06, 0.5, -0.6, -0.4], { additif: false, opacite: 0.12, maj: monte(0.08) });
    const b = new THREE.Group(); b.add(new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 14), mat(0xd9d9d9, { metalness: 0.8, roughness: 0.2 })));
    const bec = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.016, 0.09, 10), mat(0xd9d9d9, { metalness: 0.8, roughness: 0.2 })); bec.position.set(0.09, 0.02, 0); bec.rotation.z = -1; b.add(bec);
    const anse = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 8, 20, Math.PI), mat(0x222222)); anse.position.y = 0.07; b.add(anse);
    poser(g, b, 0.8, 0.08, -0.2);
    poser(g, new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.006, 0.22), mat(0xe57373, { roughness: 1 })), -0.8, 0.003, 0.25, -0.3); // torchon
  },
  atelier: g => { // poussière d'atelier, clé plate, mètre ruban
    nuage(g, 50, 0xfff0d0, 0.01, [-0.9, 0.9, 0.05, 0.5, -0.8, 0.3], { opacite: 0.35, maj: flotte });
    const cle = new THREE.Group(); cle.add(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.008, 0.025), mat(0xaab2bb, { metalness: 0.9, roughness: 0.3 })));
    const tete = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.009, 6, 12, Math.PI * 1.5), mat(0xaab2bb, { metalness: 0.9, roughness: 0.3 })); tete.rotation.x = Math.PI / 2; tete.position.x = 0.12; cle.add(tete);
    poser(g, cle, -0.8, 0.005, 0.2, 0.8);
    const metre = poser(g, new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 20), mat(0xf1c40f, { roughness: 0.5 })), 0.8, 0.02, 0.25); void metre;
  },
  espace: g => { // étoiles qui scintillent tout autour
    nuage(g, 120, 0xcfe0ff, 0.018, [-1.6, 1.6, 0.05, 1.0, -1.8, 0.4], { opacite: 0.8, maj: (pos, i, e, dt, t) => { return false; } }).userData.scintille = true;
  },
  marin: g => { // bulles qui montent du sable
    nuage(g, 45, 0xe8fbff, 0.02, [-1.0, 1.0, 0.0, 0.8, -0.9, 0.3], { additif: false, opacite: 0.55, maj: monte(0.12) });
  },
  gateau: g => { // sucre glace qui scintille dans l'air
    nuage(g, 60, 0xffffff, 0.01, [-0.9, 0.9, 0.05, 0.5, -0.8, 0.3], { opacite: 0.6, maj: flotte }).userData.scintille = true;
  },
  volcan: g => { // braises qui montent et fumée
    nuage(g, 80, 0xff8a3a, 0.02, [-1.1, 1.1, 0.0, 0.7, -0.9, 0.2], { opacite: 1, maj: monte(0.1) });
    nuage(g, 25, 0x555050, 0.12, [-1.1, -0.8, 0.05, 0.6, -0.6, -0.2], { additif: false, opacite: 0.15, maj: monte(0.05) });
  },
};
export function initAmbiance(s) { scene = s; }
export function ambianceBureau3d(id) {
  if (!scene || id === actif) return;
  actif = id;
  if (!groupes[id] && BUREAUX[id]) { const g = new THREE.Group(); BUREAUX[id](g); scene.add(g); groupes[id] = g; }
  for (const [k, g] of Object.entries(groupes)) g.visible = k === id;
}
let tPrec = 0;
export function animerAmbiance(t, camera) {
  const g = groupes[actif]; const dt = Math.min(0.1, Math.max(0, t - tPrec)); tPrec = t;
  if (!g || !g.visible) return;
  g.traverse(o => {
    if (o.userData.maj) o.userData.maj(dt, t);
    if (o.userData.scintille) o.material.uniforms.opacite.value = 0.5 + 0.3 * Math.sin(t * 2.3);
    if (o.material?.userData?.points) o.material.uniforms.echelle.value = innerHeight * Math.min(2, devicePixelRatio || 1) / 2 / Math.tan(((camera?.fov || 40) * Math.PI) / 360); // taille à l'écran = taille réelle (même rendu sur PC et téléphone)
    if (o.userData.feuille !== undefined) o.rotation.z = -Math.cos(o.userData.feuille) * 0.5 + Math.sin(t * 1.2 + o.userData.feuille) * 0.06;
  });
}
