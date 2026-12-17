// Petits outils de dessin des icônes du jeu (17/12, Louis : « refaire tous les emojis du jeu, dessinés par toi, avec une
// personnalité et un style bien à eux »). Style commun avec la mascotte Pivot : gros trait brun chocolat, couleurs chaudes,
// un reflet clair en haut à gauche. Chaque icône : viewBox 64 × 64.
export const T = '#3b200c'; // le trait
const S = (w = 3.5) => `stroke="${T}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const p = (d, f = 'none', w) => `<path d="${d}" fill="${f}" ${S(w)}/>`;
export const c = (x, y, r, f = 'none', w) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${S(w)}/>`;
export const e = (x, y, rx, ry, f = 'none', w) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${S(w)}/>`;
export const r = (x, y, w, h, rr, f = 'none', sw) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rr}" fill="${f}" ${S(sw)}/>`;
export const l = (d, w = 3.5, col = T) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const hl = (d, w = 3) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" opacity=".7"/>`; // reflet
export const sans = (d, f) => `<path d="${d}" fill="${f}"/>`; // forme sans trait (ombres, détails)
export const etoile = (x, y, R, rI, n = 5, f = '#ffd34d', rot = -90) => {
  const pts = []; for (let i = 0; i < n * 2; i++) { const a = (rot + i * 180 / n) * Math.PI / 180, rr = i % 2 ? rI : R; pts.push(`${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`); }
  return p('M' + pts.join(' L') + ' Z', f);
};
export const yeux = (x1, x2, y, rr = 3) => `<circle cx="${x1}" cy="${y}" r="${rr}" fill="${T}"/><circle cx="${x2}" cy="${y}" r="${rr}" fill="${T}"/><circle cx="${x1 + 1}" cy="${y - 1.2}" r="${rr / 3}" fill="#fff"/><circle cx="${x2 + 1}" cy="${y - 1.2}" r="${rr / 3}" fill="#fff"/>`;
export const svg = corps => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">${corps}</svg>\n`;
// Couleurs du jeu
export const OR = '#ffc93c', OR_F = '#e09a1a', ROUGE = '#ef4b3c', VERT = '#4cc764', BLEU = '#4aa8ff', VIOLET = '#a56cf0', BOIS = '#c98a4a', BOIS_F = '#8a5a2b', GRIS = '#b9bcc8', GRIS_F = '#7d8090', BLANC = '#fff8ec', ROSE = '#ff8fb1', ORANGE = '#f39a4b', NOIR = '#3b200c', CYAN = '#5fe0e0', BRUN = '#7a4520';
