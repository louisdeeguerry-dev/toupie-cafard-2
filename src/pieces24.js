// 28/12 : dessin des 24 nouvelles pièces (docs/NOUVELLES-PIECES-28-12.md). Modèles : outils/blender/pieces9.py ; fiches : src/data/pieces24.js.
// Rien ici ne rend une pièce visible : il faut qu'elle soit dans PIECES (src/data/pieces.js). outils = fonctions de topMesh.js.
import * as THREE from 'three';
export function fabriques24({ mat, finition, rivetsNiveau, modele, modeleCharge, montage, partie }) {
  const peinte = (o = {}) => mat(0xffffff, { metalness: 0.05, roughness: 0.45, vertexColors: true, ...o });
  // Base : haut = hauteur du dessus, rivets = [rayon, hauteur] des clous de niveau, plus() = parties mobiles ou d'une autre matière
  const base = (haut, corps, peau, rivets, plus) => (p, y, k) => {
    const g = new THREE.Group(), m = finition(corps(p), p), nom = p.id;
    if (modeleCharge(nom)) { plus?.(g, p, y, k); g.add(modele(nom, m, y, peau ? finition(peinte(peau), p) : null)); }
    else { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.021, haut / 1000, 40), m); c.position.y = y + haut / 2000; g.add(c); } // secours : modèle pas encore là
    rivetsNiveau(g, k, rivets[0] / 1000, y + rivets[1] / 1000); return { g, top: y + haut / 1000 };
  };
  const secours = (g, p, y, r, h) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r / 1000, r / 1000, h / 1000, 32), mat(p.couleur)); c.position.y = y; g.add(c); };
  const couronne = (corps, peau, rivets, flasque = true) => (p, y, k) => {
    const g = new THREE.Group();
    if (modeleCharge(p.id)) g.add(modele(p.id, finition(corps(p), p), y, peau ? finition(peinte(peau), p) : null));
    else { const c = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.0045, 10, 48), mat(p.couleur)); c.rotation.x = Math.PI / 2; c.position.y = y; g.add(c); }
    if (flasque) { const f = montage('couronne-flasque', mat(0x2b2f36, { metalness: 0.3 }, 'tourne'), y); if (f) g.add(f); }
    rivetsNiveau(g, k, rivets[0] / 1000, y + rivets[1] / 1000); return { g };
  };
  const pointe = (corps, peau, h = 18) => (p, k) => { const g = new THREE.Group(); if (modeleCharge(p.id)) g.add(modele(p.id, finition(corps(p), p), 0, peau ? finition(peinte(peau), p) : null)); else secours(g, p, h / 2000, 6, h); return { g, h: h / 1000 }; };
  const ame = (peau, corps, filet = 'filet') => (p, y, k) => { // le filet du socle porte la lueur du niveau
    const g = new THREE.Group(), nom = p.id; if (!modeleCharge(nom)) { secours(g, p, y + 0.008, 9, 16); return { g }; } partie(nom, filet);
    g.add(modele(nom, finition(corps ? corps(p) : mat(p.couleur, { metalness: 0.5, roughness: 0.35 }), p), y, finition(peinte(peau), p)), modele(nom + '#' + filet, mat(p.couleur, { emissive: p.couleur, emissiveIntensity: 0.6 + 0.3 * k }), y)); return { g };
  };
  return {
    'couronne-cloche': couronne(p => mat(p.couleur, { metalness: 0.95, roughness: 0.3, side: THREE.DoubleSide }), null, [30.0, 4.6]),
    'couronne-percuteurs': couronne(p => mat(p.couleur, { metalness: 0.35, roughness: 0.38, clearcoat: 0.7 }), { metalness: 0.3, roughness: 0.3, clearcoat: 0.8 }, [28.6, 3.9]),
    'couronne-emaillee': couronne(p => mat(p.couleur), { metalness: 0, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 }, [28.6, 3.4]),
    'couronne-cerclee': couronne(p => mat(p.couleur, { metalness: 0.7, roughness: 0.32 }, 'brosse'), { metalness: 0, roughness: 0.6 }, [41.0, 4.8]),
    'couronne-rateau': couronne(p => mat(p.couleur, { metalness: 0.2, roughness: 0.4, clearcoat: 0.7 }), { metalness: 0.8, roughness: 0.28 }, [31.2, 2.6]),
    // 30/12 (Louis) : mythique, deux cartouches opposées = deux Coups de pouce (outils/blender/pieces10.py) ; un seul niveau, pas de rivets ; son moyeu remplace la flasque, trop large pour elle
    'couronne-reacteurs': (p, y, k) => { partie(p.id, 'plasma'); const r = couronne(q => mat(q.couleur, { metalness: 0.55, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05 }), { metalness: 0.35, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 }, [28.6, 3], false)(p, y, 1);
      const f = modele(p.id + '#plasma', mat(0x8fe8ff, { metalness: 0, roughness: 0.4, emissive: 0x35c8ff, emissiveIntensity: 1.8 }), y); if (f) r.g.add(f); return r; },
    'pointe-givre': pointe(p => mat(p.couleur, { metalness: 0, roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.78, emissive: 0x2a7fb5, emissiveIntensity: 0.25 }), { metalness: 0, roughness: 0.9, clearcoat: 0 }),
    'pointe-champignon': pointe(p => mat(p.couleur, { metalness: 1, roughness: 0.2 }, 'tourne'), { metalness: 0.05, roughness: 0.25, clearcoat: 1 }, 16),
    'pointe-brosse': pointe(p => mat(p.couleur, { metalness: 0.02, roughness: 0.4, clearcoat: 0.7 }), { metalness: 0, roughness: 0.75, clearcoat: 0 }),
    'pointe-tungstene': pointe(p => mat(p.couleur, { metalness: 0.95, roughness: 0.26 }, 'brosse'), null),
    'ame-diapason': ame({ metalness: 0.9, roughness: 0.2, clearcoat: 0.6 }),
    'ame-barillet': ame({ metalness: 0.7, roughness: 0.25, clearcoat: 0.6 }, p => mat(p.couleur, { metalness: 0.9, roughness: 0.3 }, 'brosse')),
    'ame-filet': ame({ metalness: 0, roughness: 0.8, clearcoat: 0 }, null, 'filet_c'),
    'ame-soufflet': ame({ metalness: 0, roughness: 0.55, clearcoat: 0.3 }),
    'ame-echappement': ame({ metalness: 0.7, roughness: 0.22, clearcoat: 0.8 }, p => mat(p.couleur, { metalness: 0.6, roughness: 0.3, clearcoat: 0.8 })),
    'base-tambour': base(17, p => mat(p.couleur, { metalness: 0.1, roughness: 0.4 }), { roughness: 0.5, clearcoat: 0.35 }, [21.3, 16.9]),
    'base-contrecoup': base(14, p => mat(p.couleur, { metalness: 0.25, roughness: 0.45, clearcoat: 0.5 }), { metalness: 0.45, roughness: 0.5, clearcoat: 0.1 }, [19.0, 13.0]),
    'base-mercure': base(14, p => mat(p.couleur, { metalness: 0.4, roughness: 0.25, clearcoat: 1 }), null, [19.5, 13.6], (g, p, y) => {
      partie(p.id, 'liquide'); partie(p.id, 'verre');
      const l = new THREE.Group(); l.userData.fixe = true; // le métal liquide traîne derrière la rotation
      l.add(modele(p.id + '#liquide', mat(0xe4e9f0, { metalness: 1, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02 }), y));
      g.add(l, modele(p.id + '#verre', mat(0xcfeaf5, { metalness: 0, roughness: 0.05, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }), y));
    }),
    'base-bouee': base(17, p => mat(p.couleur, { metalness: 0, roughness: 0.6, clearcoat: 0.2 }), { metalness: 0, roughness: 0.5, clearcoat: 0.35 }, [20.5, 16.6]),
    'base-turbine': base(17, p => mat(p.couleur, { metalness: 0.7, roughness: 0.28, clearcoat: 0.8 }, 'brosse'), { metalness: 0.3, roughness: 0.3, clearcoat: 0.8 }, [23.7, 17.0]),
  };
}
