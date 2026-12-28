// 28/12 : dessin des 24 nouvelles pièces (docs/NOUVELLES-PIECES-28-12.md). Modèles : outils/blender/pieces9.py ; fiches : src/data/pieces24.js.
// Rien ici ne rend une pièce visible : il faut qu'elle soit dans PIECES (src/data/pieces.js). outils = fonctions de topMesh.js.
import * as THREE from 'three';
export function fabriques24({ mat, finition, rivetsNiveau, modele, modeleCharge, partie }) {
  const peinte = (o = {}) => mat(0xffffff, { metalness: 0.05, roughness: 0.45, vertexColors: true, ...o });
  // Base : haut = hauteur du dessus, rivets = [rayon, hauteur] des clous de niveau, plus() = parties mobiles ou d'une autre matière
  const base = (haut, corps, peau, rivets, plus) => (p, y, k) => {
    const g = new THREE.Group(), m = finition(corps(p), p), nom = p.id;
    if (modeleCharge(nom)) { plus?.(g, p, y, k); g.add(modele(nom, m, y, peau ? finition(peinte(peau), p) : null)); }
    else { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.021, haut / 1000, 40), m); c.position.y = y + haut / 2000; g.add(c); } // secours : modèle pas encore là
    rivetsNiveau(g, k, rivets[0] / 1000, y + rivets[1] / 1000); return { g, top: y + haut / 1000 };
  };
  return {
    'base-tambour': base(14, p => mat(p.couleur, { metalness: 0.1, roughness: 0.4 }), { roughness: 0.5, clearcoat: 0.35 }, [21.3, 13.9]),
    'base-contrecoup': base(14, p => mat(p.couleur, { metalness: 0.25, roughness: 0.45, clearcoat: 0.5 }), { metalness: 0.45, roughness: 0.5, clearcoat: 0.1 }, [14.6, 14.0]),
    'base-mercure': base(14, p => mat(p.couleur, { metalness: 0.4, roughness: 0.25, clearcoat: 1 }), null, [15.4, 14.0], (g, p, y) => {
      partie(p.id, 'liquide'); partie(p.id, 'verre');
      const l = new THREE.Group(); l.userData.fixe = true; // le métal liquide traîne derrière la rotation
      l.add(modele(p.id + '#liquide', mat(0xe4e9f0, { metalness: 1, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02 }), y));
      g.add(l, modele(p.id + '#verre', mat(0xcfeaf5, { metalness: 0, roughness: 0.05, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }), y));
    }),
    'base-bouee': base(17, p => mat(p.couleur, { metalness: 0, roughness: 0.6, clearcoat: 0.2 }), { metalness: 0, roughness: 0.5, clearcoat: 0.35 }, [15.0, 17.0]),
    'base-turbine': base(17, p => mat(p.couleur, { metalness: 0.7, roughness: 0.28, clearcoat: 0.8 }, 'brosse'), { metalness: 0.3, roughness: 0.3, clearcoat: 0.8 }, [15.2, 17.0]),
  };
}
