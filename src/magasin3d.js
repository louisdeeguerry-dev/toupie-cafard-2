// Les deux produits vendus à la boutique (prix en écrous et en euros), leur emballage dessiné et la place du magasin dans la scène.
// Le magasin lui-même est dans src/boutique3d.js. 31/12 (Louis) : l'ancien comptoir (mur violet, enseigne, étagère, deux boîtes) est supprimé.
import * as THREE from 'three';

export const PRODUITS = {
  paquet: { id: 'paquet', nom: 'Petit paquet', pieces: 1, prix: 100, euros: '1,00 €', desc: '1 pièce mystère' },
  carton: { id: 'carton', nom: 'Gros carton', pieces: 5, prix: 450, euros: '4,00 €', desc: '5 pièces mystère (une gratuite !)' },
};
export const POSITION_BOUTIQUE = new THREE.Vector3(1.6, 0, -0.3);

// Faces d'emballage dessinées, avec des marges : rien n'est coupé, le texte s'ajuste à la largeur
function fond(g, l, h) {
  const d = g.createLinearGradient(0, 0, l, h);
  d.addColorStop(0, '#1b1464'); d.addColorStop(0.4, '#3a0ca3'); d.addColorStop(0.7, '#7209b7'); d.addColorStop(1, '#f72585');
  g.fillStyle = d; g.fillRect(0, 0, l, h);
  const lueur = g.createRadialGradient(l * 0.7, h * 0.25, 0, l * 0.7, h * 0.25, l * 0.6);
  lueur.addColorStop(0, 'rgba(0,229,255,.45)'); lueur.addColorStop(1, 'rgba(0,229,255,0)');
  g.fillStyle = lueur; g.fillRect(0, 0, l, h);
  g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = l * 0.012;
  for (let x = -h; x < l; x += l * 0.06) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + h * 0.45, 0); g.stroke(); }
}
function texteAjuste(g, txt, x, y, largeurMax, taille, { remplir = '#fff', contour = null, epais = 0 } = {}) {
  let t = taille;
  g.font = `900 ${t}px sans-serif`;
  while (g.measureText(txt).width > largeurMax && t > 8) { t--; g.font = `900 ${t}px sans-serif`; }
  if (contour) { g.lineJoin = 'round'; g.lineWidth = epais || t * 0.18; g.strokeStyle = contour; g.strokeText(txt, x, y); }
  g.fillStyle = remplir; g.fillText(txt, x, y);
}
// 6/12 (refonte des boîtes) : soleil rayonnant derrière l'emblème, étincelles, damier « course » en bas
function soleil(g, cx, cy, r, n = 18) {
  g.save(); g.translate(cx, cy);
  for (let i = 0; i < n; i++) { g.rotate(Math.PI * 2 / n); g.fillStyle = i % 2 ? 'rgba(255,224,102,.22)' : 'rgba(0,229,255,.16)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-r * 0.2, -r); g.lineTo(r * 0.2, -r); g.fill(); }
  g.restore();
}
function etincelles(g, l, h, n = 14, graine = 3) {
  let s = graine; const a = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n; i++) { const x = a() * l, y = a() * h, r = (0.012 + a() * 0.03) * l; g.fillStyle = ['#fff', '#ffe066', '#00e5ff', '#ff7bd8'][i % 4];
    g.beginPath(); for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.25 : r, an = k * Math.PI / 4; g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } g.fill(); }
}
function damier(g, l, y, hb) { const c = hb / 2; for (let x = 0; x < l; x += c) for (let k = 0; k < 2; k++) { g.fillStyle = ((x / c + k) | 0) % 2 ? '#111' : '#fff'; g.fillRect(x, y + k * c, c, c); } }
function cadre(g, l, h) { // liseré blanc intérieur, comme une boîte de jouet
  g.lineWidth = l * 0.025; g.strokeStyle = 'rgba(255,255,255,.55)';
  g.strokeRect(l * 0.03, l * 0.03, l - l * 0.06, h - l * 0.06);
}
export function texture(produit, l, h, type = 'face') {
  const c = document.createElement('canvas'); c.width = l; c.height = h;
  const g = c.getContext('2d');
  fond(g, l, h);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const marge = l * 0.1, utile = l - 2 * marge, cx = l / 2;
  if (type === 'cote') { // bande verticale : « PIÈCE MYSTÈRE »
    g.save(); g.translate(cx, h / 2); g.rotate(-Math.PI / 2);
    texteAjuste(g, produit.pieces > 1 ? 'GROS CARTON · 5 PIÈCES' : 'PIÈCE MYSTÈRE', 0, 0, h * 0.86, l * 0.32, { remplir: '#ffe066', contour: '#3a0ca3' });
    g.restore(); etincelles(g, l, h, 8, 11); cadre(g, l, h);
    return fin(c);
  }
  if (type === 'dessus') { soleil(g, cx, h / 2, Math.max(l, h) * 0.75, 24); etincelles(g, l, h, 10, 5); texteAjuste(g, '?', cx, h / 2, l * 0.5, h * 0.62, { remplir: '#ffe066', contour: '#3a0ca3' }); cadre(g, l, h); return fin(c); }
  // Face avant
  const cy = h * 0.34, r = Math.min(utile * 0.42, h * 0.2);
  soleil(g, cx, cy, Math.max(l, h) * 0.7); etincelles(g, l, h, 16, 7);
  damier(g, l, h - l * 0.1, l * 0.06);
  cadre(g, l, h);
  const cols = ['#ffd23f', '#ff7b00', '#e8005a', '#7209b7', '#00e5ff'];
  g.save(); g.shadowColor = 'rgba(0,229,255,.8)'; g.shadowBlur = r * 0.4;
  cols.forEach((col, i) => { g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, (i / 5) * Math.PI * 2, ((i + 1) / 5) * Math.PI * 2); g.fillStyle = col; g.fill(); });
  g.restore();
  g.lineWidth = r * 0.1; g.strokeStyle = 'rgba(255,255,255,.6)'; g.setLineDash([r * 0.18, r * 0.12]);
  g.beginPath(); g.arc(cx, cy, r * 0.75, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
  g.beginPath(); g.arc(cx, cy, r * 0.4, 0, Math.PI * 2); g.fillStyle = '#2b2f36'; g.fill();
  texteAjuste(g, '?', cx, cy + r * 0.04, r * 0.6, r * 0.6);
  // Titre sur deux lignes, ajusté à la largeur utile
  texteAjuste(g, 'TOUPIE', cx, h * 0.63, utile, l * 0.2, { contour: '#e8005a' });
  texteAjuste(g, globalThis.__BOITE_CAFARD_2 ? 'CAFARD 2' : 'ROYALE', cx, h * 0.75, utile, l * 0.2, { contour: '#e8005a' }); // 24/12 : nom public Toupie Royale (ancien : globalThis.__BOITE_CAFARD_2)
  texteAjuste(g, produit.pieces > 1 ? '5 PIÈCES MYSTÈRE' : '1 PIÈCE MYSTÈRE', cx, h * 0.87, utile, l * 0.09, { remplir: '#ffe066' });
  // Pastille de prix (dans la marge, en haut à droite) : « 100 / ÉCROUS »
  if (!produit.prix || produit.prix === '?') return fin(c); // boîte à ouvrir : pas d'étiquette de prix
  const px = l - marge - l * 0.1, py = marge + l * 0.1, pr = l * 0.12;
  g.beginPath(); g.arc(px, py, pr, 0, Math.PI * 2); g.fillStyle = '#ffd23f'; g.fill();
  g.lineWidth = pr * 0.14; g.strokeStyle = '#c1121f'; g.stroke();
  texteAjuste(g, String(produit.prix), px, py - pr * 0.18, pr * 1.6, pr * 0.62, { remplir: '#c1121f' });
  texteAjuste(g, 'ÉCROUS', px, py + pr * 0.42, pr * 1.5, pr * 0.3, { remplir: '#c1121f' });
  if (produit.pieces > 1) texteAjuste(g, '×5', marge + l * 0.1, marge + l * 0.1, l * 0.25, l * 0.16, { remplir: '#00e5ff', contour: '#1b1464' });
  return fin(c);
}
function fin(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
