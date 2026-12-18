// Planche de vignettes de toutes les pièces de toupie (inventaire visuel, 18/12). Dans l'onglet du jeu, console :
//   const P = await import('/outils/emboitement/planche.mjs?' + Date.now()); await P.planche({ slot: 'base' });   // ou 'toupies' : assemblages
// Affiche une grande image par-dessus le jeu (clic pour la fermer). Éclairage : HDRI du jeu (Poly Haven, CC0).
const U = s => new URL(s, location.href).href;
const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports;
const THREE = await import(U(im['three']));
const { RGBELoader } = await import(U(im['./vendor/jsm/loaders/RGBELoader.js']));
const TM = await import(U(im['./src/topMesh.js']));
const { PIECES } = await import(U(im['./src/data/pieces.js']));

export async function planche({ slot = 'base', taille = 150, colonnes = 7, ids = null, eclate = false } = {}) {
  await TM.chargerModeles();
  const liste = ids || PIECES.filter(p => p.slot === slot).map(p => p.id);
  const rd = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); rd.setSize(taille, taille); rd.setPixelRatio(1);
  rd.toneMapping = THREE.ACESFilmicToneMapping; rd.toneMappingExposure = 0.9;
  const hdr = await new RGBELoader().loadAsync('assets/hdri/studio_small_09_1k.hdr'), pm = new THREE.PMREMGenerator(rd), env = pm.fromEquirectangular(hdr).texture;
  const sc = new THREE.Scene(); sc.environment = env; sc.background = new THREE.Color(0x2a2d33);
  const lum = new THREE.DirectionalLight(0xffffff, 1.2); lum.position.set(1, 2, 1.5); sc.add(lum);
  const cam = new THREE.PerspectiveCamera(30, 1, 0.001, 5);
  const lignes = Math.ceil(liste.length / colonnes), cv = document.createElement('canvas'); cv.width = colonnes * taille; cv.height = lignes * taille;
  const c2 = cv.getContext('2d'); c2.font = '11px sans-serif'; c2.fillStyle = '#fff';
  liste.forEach((id, i) => {
    const p = PIECES.find(q => q.id === id);
    let objet, t = null;
    if (typeof id === 'object') { t = TM.creerToupie(id); objet = t.racine; } else objet = TM.creerPieceToupie(id, 3);
    if (eclate && t) { t.parts.ame.position.y += 0.02; t.parts.couronne.position.y += 0.01; t.parts.pointe.position.y -= 0.012; }
    sc.add(objet);
    const b = new THREE.Box3().setFromObject(objet), c = b.getCenter(new THREE.Vector3()), r = b.getSize(new THREE.Vector3()).length() / 2;
    cam.position.set(c.x + r * 1.6, c.y + r * 1.5, c.z + r * 2.4); cam.lookAt(c); cam.near = r * 0.05; cam.far = r * 20; cam.updateProjectionMatrix();
    rd.render(sc, cam);
    c2.drawImage(rd.domElement, (i % colonnes) * taille, Math.floor(i / colonnes) * taille);
    c2.fillText(String(typeof id === 'object' ? [id.base, id.couronne, id.pointe].join('+') : id).replace(/^(base|couronne|pointe|ame)-/, ''), (i % colonnes) * taille + 4, Math.floor(i / colonnes) * taille + 13);
    sc.remove(objet); if (t) TM.libererToupie(t);
  });
  rd.dispose();
  const img = document.createElement('img'); img.src = cv.toDataURL(); img.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;max-width:100vw;max-height:100vh;background:#000';
  img.onclick = () => img.remove(); document.body.appendChild(img);
  return { n: liste.length, largeur: cv.width, hauteur: cv.height };
}
