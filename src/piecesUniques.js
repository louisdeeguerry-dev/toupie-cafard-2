// Pièces uniques (6/12, refonte graphique demandée par Louis) : chaque pièce qui partageait la forme d'une autre
// (même modèle, autre couleur) a désormais SA silhouette, dessinée ici en procédural.
// (Base plume, Couronne tirelire et Pointe pièce d'or : modèles Blender faits par Louis, outils/blender/pieces4.py.)
// Règle 5 : ce qu'on voit explique les stats (masselottes = Inertie, ressorts = Rebond, couronne royale haute = Équilibre −…).
// Repères : pointe de y = 0 (sol) à h ; base de y (bas) à top ; couronne autour de y, rayon R = 0.034 ; âme posée en y.
import * as THREE from 'three';

// 18/12 (étape 3) : formes ramenées dans leur gabarit d'emboîtement ; anciennes formes : globalThis.__FORMES_AVANT_EMBOITEMENT = true
const EMB = () => !globalThis.__FORMES_AVANT_EMBOITEMENT;

export function fabriquesUniques({ mat, finition, rivetsNiveau, geoCoeur, montage = () => null }) {
  const PI = Math.PI, TAU = PI * 2, R = 0.034;
  const add = (g, geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
    const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); g.add(o); return o; };
  const tour = (n, f, a0 = 0) => { for (let i = 0; i < n; i++) f(i, a0 + (i / n) * TAU); };
  // Repère tourné vers l'angle a : +x local = direction radiale, +z local = tangente
  const rad = (g, a) => { const s = new THREE.Group(); s.rotation.y = -a; g.add(s); return s; };
  const tore = (g, r, t, y, m, seg = 48) => add(g, new THREE.TorusGeometry(r, t, 10, seg), m, 0, y, 0, PI / 2);
  const cyl = (rh, rb, h, s = 32, ouvert = false) => new THREE.CylinderGeometry(rh, rb, h, s, 1, ouvert);
  const tourne = (profil, s = 48) => new THREE.LatheGeometry(profil.map(([x, y]) => new THREE.Vector2(x, y)), s);
  const pulse = (m, base, vit = 3) => { m.userData.pulse = { base, vit }; return m; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const tube = (pts, r, seg = 64, rs = 8, ferme = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, ferme), seg, r, rs, ferme);
  const helice = (spires, r0, r1, y0, y1, n = 20) => { const pts = []; for (let i = 0; i <= spires * n; i++) { const s = i / (spires * n), a = s * spires * TAU, r = r0 + (r1 - r0) * s; pts.push(V(Math.cos(a) * r, y0 + (y1 - y0) * s, Math.sin(a) * r)); } return pts; };
  const P = (p, o = {}, motif = null) => finition(mat(p.couleur, o, motif), p); // matière principale de la pièce
  const disque = (g, y) => { const md = montage('couronne-flasque', mat(0x2b2f36, { metalness: 0.3 }, 'tourne'), y); if (md) return g.add(md); add(g, cyl(R, R, 0.003, 40), mat(0x2b2f36, { metalness: 0.3 }, 'tourne'), 0, y); }; // relie la couronne à la base (18/12 : flasque ajourée de l'Artiste, sinon l'ancien disque plein)
  // 18/12 : platine de l'Artiste (pointe-platine.glb, dessus en y = h) à la place du collier de chaque pointe du code ; sinon l'ancien collier
  const platine = (g, p, ancien) => { const md = montage('pointe-platine', P(p, { metalness: 0.9, roughness: 0.3 }, 'tourne'), 0.018); if (md) g.add(md); else if (ancien) ancien(); };
  const acier = (o = {}) => mat(0xc9d0d8, { metalness: 1, roughness: 0.25, ...o }, 'brosse');

  return {
    // ================================================================ BASES
    // Lestée : corps évasé vers le bas (centre de gravité bas → Équilibre +), 8 masselottes de plomb serties au bord (Inertie +)
    'base-lestee': (p, y, k) => {
      const g = new THREE.Group(), h = 0.013, m = P(p, { metalness: 0.7, roughness: 0.45 }, 'martele');
      const plomb = mat(0x6a7078, { metalness: 0.35, roughness: 0.8 }, 'martele'), vis = mat(0x1d2025, { metalness: 0.9, roughness: 0.3 });
      const e = EMB(); // 18/12 : évasée mais r ≤ 25,5 mm (à 32 mm elle traversait toutes les couronnes), masselottes hors de la place de l'âme, écrou affleurant
      add(g, tourne(e ? [[0, 0], [0.025, 0], [0.0255, 0.003], [0.0235, h], [0, h]] : [[0, 0], [0.031, 0], [0.032, 0.0025], [0.026, h], [0, h]]), m, 0, y);
      const rM = e ? 0.0038 : 0.0042, dM = e ? 0.0204 : 0.0205, geoM = cyl(rM, rM, 0.0042, 18), fente = new THREE.BoxGeometry(0.0048, 0.0006, 0.0009);
      tour(8, (i, a) => { const x = Math.cos(a) * dM, z = Math.sin(a) * dM; add(g, geoM, plomb, x, y + h - 0.0011, z); add(g, fente, vis, x, y + h + 0.0011, z, 0, -a); });
      add(g, cyl(0.0075, 0.0075, 0.0022, 6), vis, 0, y + h + (e ? -0.0009 : 0.0011)); // gros écrou central
      rivetsNiveau(g, k, EMB() ? 0.0195 : 0.012, y + h + 0.0006); // 18/12 : rivets de niveau hors de la place de l'âme (r ≥ 18,7 mm)
      return { g, top: y + h };
    },
    // Écailles : 4 rangées d'écailles bombées imbriquées comme des tuiles (chaque rangée recouvre le haut de la suivante) → Blocage
    'base-ecailles': (p, y, k) => {
      const g = new THREE.Group(), h = 0.0155, m = P(p, { metalness: 0.8, roughness: 0.3 }, 'ecailles');
      add(g, cyl(0.019, 0.016, h, 32), mat(0x1c2a23, { metalness: 0.5, roughness: 0.5 }), 0, y + h / 2);
      const geo = new THREE.SphereGeometry(0.0062, 14, 10);
      // 18/12 : les écailles sont resserrées (r ≤ 25,5 mm) et tassées (rien au-dessus du haut, où se pose l'âme) dans un sous-groupe
      const sc = EMB() ? new THREE.Group() : null, cible = sc || g, y0 = sc ? 0 : y;
      if (sc) { sc.position.y = y; sc.scale.set(0.91, 0.83, 0.91); g.add(sc); }
      [[0.0245, 0.0032, 14, 0], [0.0228, 0.0068, 14, 0.5], [0.0202, 0.0104, 12, 0], [0.0168, 0.0138, 10, 0.5]].forEach(([r, dy, n, dec], rang) =>
        tour(n, (i, a) => add(rad(cible, a), geo, m, r, y0 + dy, 0, 0, 0, 0.42 + 0.12 * rang, 0.34, 0.95, 0.85), dec * TAU / n));
      add(g, cyl(0.012, 0.014, 0.002, 24), m, 0, y + h - 0.001);
      rivetsNiveau(g, k, EMB() ? 0.0195 : 0.009, y + h + 0.0004); // 18/12 : rivets de niveau hors de la place de l'âme (r ≥ 18,7 mm)
      return { g, top: y + h };
    },
    // Cotte de mailles : diamètre réduit (Diamètre −), gilet de cuir rembourré couvert d'anneaux entrelacés (Blocage, Vitalité)
    'base-cotte': (p, y, k) => {
      const g = new THREE.Group(), h = 0.014, cuir = mat(0x5a3b22, { metalness: 0, roughness: 0.8 }, 'cuir'), m = P(p, { metalness: 1, roughness: 0.3 });
      add(g, cyl(0.0205, 0.0205, h, 32), cuir, 0, y + h / 2);
      for (const dy of [0.0012, h - 0.0012]) tore(g, 0.021, 0.0013, y + dy, cuir);
      const geo = new THREE.TorusGeometry(0.0021, 0.00055, 6, 12);
      for (let rang = 0; rang < 4; rang++) tour(24, (i, a) => add(rad(g, a), geo, m, 0.0218, y + 0.0032 + rang * 0.0026, 0, (rang % 2 ? 0.55 : -0.55), PI / 2, 0), rang % 2 ? PI / 24 : 0);
      tour(4, (i, a) => add(g, new THREE.BoxGeometry(0.0016, 0.0022, 0.0035), mat(0x8a6a2a, { metalness: 1, roughness: 0.35 }), Math.cos(a) * 0.0215, y + h - 0.0012, Math.sin(a) * 0.0215, 0, -a)); // boucles
      rivetsNiveau(g, k, EMB() ? 0.019 : 0.014, y + h + 0.0005); // 18/12 : rivets de niveau hors de la place de l'âme (r ≥ 18,7 mm)
      return { g, top: y + h };
    },
    // Coffre : un vrai coffre en bois cerclé de ferrures (Tirelire), couvercle bombé, cadenas et fente à pièces ; massif et carré (Élan −, Rebond −)
    'base-coffre': (p, y, k) => {
      const g = new THREE.Group(), L = EMB() ? 0.0326 : 0.035, h = 0.0125, bois = P(p, { metalness: 0.05, roughness: 0.7 }, 'bois');
      const fer = mat(0x2e3238, { metalness: 0.85, roughness: 0.45 }, 'martele'), laiton = mat(0xd4a83a, { metalness: 1, roughness: 0.28 });
      add(g, new THREE.BoxGeometry(L, h, L), bois, 0, y + h / 2);
      add(g, new THREE.CylinderGeometry(L / 2, L / 2, L, 24, 1, false, 0, PI), bois, 0, y + h, 0, 0, 0, PI / 2, 0.26, 1, 1); // couvercle bombé
      for (const z of [-L * 0.3, L * 0.3]) { // deux cerclages : sur les côtés et par-dessus le couvercle
        add(g, new THREE.BoxGeometry(L + 0.0012, h, 0.0022), fer, 0, y + h / 2, z);
        const arc = add(g, new THREE.TorusGeometry(L / 2 + 0.0004, 0.0009, 6, 24, PI), fer, 0, y + h, z); arc.scale.set(1, 0.26, 1);
      }
      for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) add(g, new THREE.BoxGeometry(0.0034, h + 0.0006, 0.0034), fer, sx * L / 2, y + h / 2, sz * L / 2); // coins ferrés
      tour(16, (i, a) => { const sx = i % 4 < 2 ? 1 : -1, sz = i % 2 ? 1 : -1, cote = i < 8; add(g, new THREE.SphereGeometry(0.0007, 6, 4), laiton, cote ? sx * (L / 2 + 0.0007) : (i % 4 - 1.5) * 0.007, y + 0.003 + (i % 3) * 0.003, cote ? sz * L * 0.3 : sz * (L / 2 + 0.0007)); });
      add(g, new THREE.BoxGeometry(0.0065, 0.007, 0.0022), laiton, 0, y + h * 0.55, L / 2 + 0.0011); // cadenas
      add(g, new THREE.TorusGeometry(0.0022, 0.0006, 6, 12, PI), fer, 0, y + h * 0.55 + 0.0035, L / 2 + 0.0011);
      add(g, new THREE.BoxGeometry(0.008, 0.0008, 0.0016), mat(0x120c08), 0, y + h + L / 2 * 0.26 + (EMB() ? -0.0002 : 0.0002), 0); // fente à pièces (18/12 : coffre 32,6 mm, coins ferrés à r ≤ 25,5 ; fente creusée, pas en relief sous l'âme)
      if (EMB()) rivetsNiveau(g, k, 0.0172, y + h * 0.3); else rivetsNiveau(g, k, 0.01, y + h + 0.0048); // 18/12 : rivets sur les flancs du coffre (sur le couvercle, ils entraient dans l'âme)
      return { g, top: y + h + 0.0045 };
    },
    // Ressorts : deux plateaux séparés par 6 ressorts hélicoïdaux (suspension) — la toupie rebondit (Rebond ++), mais tangue (Équilibre −)
    'base-ressorts': (p, y, k) => {
      const g = new THREE.Group(), m = P(p, { metalness: 0.75, roughness: 0.3 }, 'anodise'), ac = acier();
      add(g, cyl(0.025, 0.025, 0.0028, 40), m, 0, y + 0.0014);
      add(g, cyl(0.024, 0.0245, 0.0028, 40), m, 0, y + 0.0136);
      const geo = tube(helice(4.5, 0.0033, 0.0033, 0, 0.0094, 18), 0.00065, 90, 6);
      tour(6, (i, a) => add(g, geo, ac, Math.cos(a) * 0.017, y + 0.0028, Math.sin(a) * 0.017));
      add(g, cyl(0.0035, 0.0035, 0.011, 16), ac, 0, y + 0.0082); // guide central
      tour(6, (i, a) => add(g, cyl(0.0012, 0.0012, 0.0008, 10), mat(0x1d2025), Math.cos(a) * 0.017, y + 0.0154, Math.sin(a) * 0.017), PI / 6);
      rivetsNiveau(g, k, EMB() ? 0.02 : 0.009, y + 0.0154); // 18/12 : rivets de niveau hors de la place de l'âme (r ≥ 18,7 mm)
      return { g, top: y + 0.015 };
    },
    // Aimantée : rotor de 8 aimants permanents alternés (pôles N rouges / S bleus) sur un noyau d'acier et une semelle d'acier :
    // elle « colle » au plateau (Équilibre +), mais absorbe les chocs (Rebond −) et tire le lancer de travers (Précision −)
    'base-aimantee': (p, y, k) => {
      const g = new THREE.Group(), h = 0.012, N = mat(0xd63031, { metalness: 0.35, roughness: 0.35 }), S = mat(0x2e64d6, { metalness: 0.35, roughness: 0.35 }), ac = acier();
      const e = EMB(); // 18/12 : semelle et aimants ramenés à r ≤ 25,5 mm (alésage des couronnes)
      add(g, cyl(e ? 0.0255 : 0.028, e ? 0.0255 : 0.028, 0.0022, 48), ac, 0, y + 0.0011);
      tour(8, (i, a) => add(g, new THREE.CylinderGeometry(e ? 0.025 : 0.026, e ? 0.025 : 0.026, h - 0.003, 12, 1, false, a + 0.05, TAU / 8 - 0.1), i % 2 ? S : N, 0, y + 0.0022 + (h - 0.003) / 2));
      add(g, cyl(0.011, 0.011, h, 32), finition(mat(p.couleur, { metalness: 0.9, roughness: 0.25 }, 'brosse'), p), 0, y + h / 2);
      add(g, cyl(e ? 0.0245 : 0.0265, e ? 0.0245 : 0.0265, 0.0012, 48), ac, 0, y + h - 0.0005);
      tour(8, (i, a) => add(g, new THREE.BoxGeometry(0.0034, 0.0004, i % 2 ? 0.0034 : 0.0008), mat(0xffffff, { metalness: 0, roughness: 0.4 }), Math.cos(a + TAU / 16) * 0.02, y + h + 0.0002, Math.sin(a + TAU / 16) * 0.02, 0, -a)); // repères + / −
      rivetsNiveau(g, k, e ? 0.0215 : 0.0075, y + h + 0.0006); // 18/12 : rivets de niveau hors de la place de l'âme (r ≥ 18,7 mm)
      return { g, top: y + h };
    },
    // Pendule : une cage d'horloge (plateaux, 4 colonnes dorées, verre) où bat un balancier — il entretient la rotation (Second souffle)
    'base-pendule': (p, y, k) => {
      const g = new THREE.Group(), m = P(p, { metalness: 0.6, roughness: 0.3 }, 'grave'), or = mat(0xd4a017, { metalness: 1, roughness: 0.22 }, 'grave');
      add(g, cyl(0.0235, 0.026, 0.004, 40), m, 0, y + 0.002);
      add(g, cyl(0.021, 0.0225, 0.003, 40), m, 0, y + 0.0165);
      tour(4, (i, a) => { add(g, cyl(0.0013, 0.0013, 0.0125, 10), or, Math.cos(a) * 0.019, y + 0.0103, Math.sin(a) * 0.019); add(g, new THREE.SphereGeometry(0.0019, 10, 8), or, Math.cos(a) * 0.019, y + 0.0045, Math.sin(a) * 0.019); }, PI / 4);
      add(g, cyl(0.0175, 0.0175, 0.0115, 40, true), sansVernisVerre(), 0, y + 0.0098);
      const b = new THREE.Group(); b.position.set(0, y + 0.0148, 0); b.userData.balancier = true; g.add(b);
      add(b, cyl(0.0004, 0.0004, 0.0065, 6), or, 0, -0.0033, 0);
      add(b, cyl(0.0032, 0.0032, 0.0014, 24), or, 0, -0.0068, 0, PI / 2);
      add(g, new THREE.TorusGeometry(0.0048, 0.0006, 6, 24, PI), or, 0, y + 0.0148, 0.0001, 0, 0, PI); // arc gradué
      rivetsNiveau(g, k, EMB() ? 0.019 : 0.013, y + 0.0182); // 18/12 : rivets de niveau hors de la place de l'âme (r ≥ 18,7 mm)
      return { g, top: y + 0.018 };
    },
    // Braise : un brasero en fonte (coupe évasée sur 3 pieds), grille et braises rougeoyantes, évents lumineux (Feu) ; la fonte pèse (Poids +)
    'base-braise': (p, y, k) => {
      const g = new THREE.Group(), fonte = P(p, { metalness: 0.6, roughness: 0.6 }, 'roche');
      fonte.side = THREE.DoubleSide;
      const e = EMB(), kr = e ? 0.917 : 1, dyB = e ? -0.001 : 0; // 18/12 : coupe ramenée à r 25,5 mm (elle touchait la couronne), braises 1 mm plus bas (sous l'âme)
      add(g, tourne([[0, 0.0015], [0.012, 0.0015], [0.0225, 0.0075], [0.0278, 0.0138], [0.0262, 0.0145], [0.0208, 0.009], [0, 0.0068]].map(([x, yy]) => [x * kr, yy])), fonte, 0, y);
      tour(3, (i, a) => add(g, new THREE.BoxGeometry(0.004, 0.0028, 0.0028), fonte, Math.cos(a) * 0.0095, y + 0.0014, Math.sin(a) * 0.0095, 0, -a));
      const braise = pulse(mat(0xff5a1f, { emissive: 0xff3b0a, emissiveIntensity: 1.3, flatShading: true }, 'roche'), 1.3, 4);
      tour(11, (i, a) => add(g, new THREE.DodecahedronGeometry(0.0024 + 0.0009 * (i % 3), 0), braise, Math.cos(a) * (0.009 + 0.006 * (i % 2)), y + 0.0088 + dyB + 0.0012 * (i % 3), Math.sin(a) * (0.009 + 0.006 * (i % 2)), i, i * 2, 0));
      const grille = mat(0x1a1a1a, { metalness: 0.8, roughness: 0.45 });
      for (let j = -2; j <= 2; j++) add(g, new THREE.BoxGeometry(0.046 * Math.sqrt(1 - (j / 3.2) ** 2) * 0.95, 0.0011, 0.0013), grille, 0, y + 0.0128, j * 0.0075);
      const event = pulse(mat(0xffa21f, { emissive: 0xff6a00, emissiveIntensity: 1.6 }), 1.6, 5);
      tour(8, (i, a) => add(rad(g, a), new THREE.SphereGeometry(0.0016, 10, 6), event, 0.0205 * kr, y + 0.0062, 0, 0, 0, 0.75, 0.35, 1, 1));
      add(g, cyl(0.006, 0.006, 0.0014, 8), grille, 0, y + 0.0138); // plaque où se visse l'âme
      rivetsNiveau(g, k, e ? 0.0225 : 0.026, y + 0.0146);
      return { g, top: y + 0.0145 };
    },

    // ================================================================ COURONNES
    // Broyeuse : anneau lourd (Poids +) portant des tambours crantés montés sur chapes — ils broient au contact (Lames) ; un tambour par niveau
    'couronne-broyeuse': (p, y, k) => {
      const g = new THREE.Group(), m = P(p, { metalness: 0.6, roughness: 0.45 }, 'martele'), ac = mat(0x8f99a4, { metalness: 1, roughness: 0.35 }, 'moletage');
      tore(g, R - 0.002, 0.0048, y, m);
      const n = 2 + k, geoT = cyl(0.0042, 0.0042, 0.0085, 16), geoC = new THREE.BoxGeometry(0.0011, 0.0011, 0.0085), chape = new THREE.BoxGeometry(0.0075, 0.0034, 0.0011);
      tour(n, (i, a) => { const s = rad(g, a), x = R + 0.0058;
        add(s, geoT, ac, x, y, 0, PI / 2);
        for (let j = 0; j < 8; j++) { const b = (j / 8) * TAU; add(s, geoC, m, x + Math.cos(b) * 0.0044, y + Math.sin(b) * 0.0044, 0, 0, 0, b); }
        for (const z of [-0.0049, 0.0049]) add(s, chape, m, R + 0.0026, y, z); });
      disque(g, y);
      return { g };
    },
    // Épines : tige de ronce torsadée, fine et légère (Inertie −), hérissée d'épines crochues (Lames) — 3 épines de plus par niveau
    'couronne-epines': (p, y, k) => {
      const g = new THREE.Group(), tige = P(p, { metalness: 0.05, roughness: 0.75 }, 'bois'), epine = mat(0x2a1a12, { metalness: 0.2, roughness: 0.4 });
      for (const ph of [0, PI]) { const pts = []; for (let i = 0; i < 96; i++) { const a = (i / 96) * TAU; pts.push(V(Math.cos(a) * (R + 0.0016 * Math.sin(7 * a + ph)), y + 0.0016 * Math.cos(7 * a + ph), Math.sin(a) * (R + 0.0016 * Math.sin(7 * a + ph)))); }
        add(g, tube(pts, ph ? 0.0016 : 0.0021, 192, 8, true), tige); }
      const n = 8 + 3 * k, geo = new THREE.ConeGeometry(0.0013, 0.0095, 6);
      tour(n, (i, a) => add(rad(g, a), geo, epine, R + 0.0055, y + (i % 2 ? 0.0012 : -0.0012), 0, 0.35 * (i % 2 ? 1 : -1), 0, -PI / 2, 1, 1, 1).rotateX(0.5));
      const feuille = mat(0x4f7a34, { metalness: 0, roughness: 0.6, side: THREE.DoubleSide });
      tour(4, (i, a) => add(rad(g, a), new THREE.SphereGeometry(0.0036, 10, 6), feuille, R + 0.002, y + 0.0035, 0, 0.6, 0.4, 0, 1, 0.18, 0.55), 0.4);
      disque(g, y);
      return { g };
    },
    // Crocs : une mâchoire (gencive) armée de grands crocs recourbés vers le bas : peu nombreux mais terribles (Critique ++, Lames −)
    'couronne-crocs': (p, y, k) => {
      const g = new THREE.Group(), gencive = mat(0x7a1f2e, { metalness: 0.05, roughness: 0.45 }, 'cuir'), ivoire = P(p, { metalness: 0.05, roughness: 0.3 });
      add(g, new THREE.TorusGeometry(R, 0.0052, 12, 48), gencive, 0, y, 0, PI / 2, 0, 0, 1, 1, 1.35);
      const n = 2 + k, croc = new THREE.ConeGeometry(0.003, 0.0145, 12), dent = new THREE.ConeGeometry(0.0014, 0.005, 6);
      for (const v of [croc, dent]) v.translate(0, (v === croc ? 0.0145 : 0.005) / 2, 0);
      tour(n, (i, a) => { const s = rad(g, a); add(s, croc, ivoire, R + 0.0035, y - 0.001, 0, 0, 0, -PI / 2 - 0.55);
        for (const da of [-0.33, 0.33]) add(rad(g, a + da * TAU / n), dent, ivoire, R + 0.004, y - 0.0018, 0, 0, 0, -PI / 2 - 0.3); });
      disque(g, y);
      return { g };
    },
    // Tisseuse : une toile d'araignée tendue sur un anneau léger (fils rayonnants + spirale de capture), 3 filières et son araignée (Toile, Combo)
    'couronne-tisseuse': (p, y, k) => {
      const g = new THREE.Group(), m = P(p, { metalness: 0.4, roughness: 0.4 }, 'grene');
      const soie = mat(0xffffff, { metalness: 0, roughness: 0.4, emissive: 0x8fb8d8, emissiveIntensity: 0.35, transparent: true, opacity: 0.85 });
      tore(g, R + 0.007, 0.0016, y + 0.002, m);
      tore(g, R - 0.002, 0.0028, y, m);
      const nr = 12, yt = y + 0.0022, e = EMB(), r0 = e ? 0.0265 : 0.011, r1 = e ? R + 0.007 : 0.011 + R * 0.72; // 18/12 : la toile reste dans l'anneau (de l'alésage 26,5 mm au bord) : tendue jusqu'à 11 mm, elle traversait la base
      tour(nr, (i, a) => add(rad(g, a), cyl(0.0003, 0.0003, r1 - r0, 4), soie, (r0 + r1) / 2, yt, 0, 0, 0, PI / 2));
      const pts = []; for (let i = 0; i <= nr * 5; i++) { const a = (i / nr) * TAU, t = i / (nr * 5); const rr = e ? r0 + t * 0.0125 : 0.012 + t * (R - 0.006); pts.push(V(Math.cos(a) * rr, yt, Math.sin(a) * rr)); }
      add(g, tube(pts, 0.00028, 400, 4), soie);
      tour(nr, (i, a) => add(g, new THREE.SphereGeometry(0.0007, 6, 4), soie, Math.cos(a) * (R + 0.007), yt, Math.sin(a) * (R + 0.007)));
      tour(3, (i, a) => add(rad(g, a), new THREE.ConeGeometry(0.0021, 0.0055, 10), mat(0xd9e2ec, { metalness: 0.85, roughness: 0.25 }), R + 0.0095, y + 0.002, 0, 0, 0, -PI / 2), 0.5);
      const noir = mat(0x15131a, { metalness: 0.3, roughness: 0.35 }), ar = new THREE.Group(); // l'araignée, sur la toile
      add(ar, new THREE.SphereGeometry(0.0026, 10, 8), noir, 0.0028, 0, 0, 0, 0, 0, 1.2, 0.8, 1); add(ar, new THREE.SphereGeometry(0.0016, 8, 6), noir, -0.0012, 0, 0);
      add(ar, new THREE.SphereGeometry(0.0007, 6, 4), mat(0xd63031, { emissive: 0xd63031, emissiveIntensity: 0.6 }), 0.0035, 0.0018, 0);
      for (let j = 0; j < 4; j++) for (const s of [-1, 1]) add(ar, tube([V(-0.0008, 0, 0), V(-0.001 + j * 0.0012, 0.0016, s * 0.003), V(-0.002 + j * 0.0016, -0.0006, s * 0.0045)], 0.00028, 8, 4), noir);
      ar.position.set(Math.cos(0.9) * (e ? 0.033 : 0.024), yt + 0.0012, Math.sin(0.9) * (e ? 0.033 : 0.024)); ar.rotation.y = -0.9; g.add(ar);
      disque(g, y);
      return { g };
    },
    // Chaîne : de gros maillons entrelacés (un sur deux à plat) tenus par 4 crochets — la couronne déborde (Diamètre +) et enchaîne les coups (Combo)
    'couronne-chaine': (p, y, k) => {
      const g = new THREE.Group(), maillon = mat(0xb8c0c8, { metalness: 1, roughness: 0.25 }, 'brosse'), m = P(p, { metalness: 0.8, roughness: 0.3 }, 'martele');
      const geo = new THREE.TorusGeometry(0.0038, 0.0011, 8, 18), Rc = R + 0.0065;
      tour(22, (i, a) => { const s = rad(g, a); if (i % 2) add(s, geo, maillon, Rc, y, 0, 0, PI / 2, 0, 1.65, 1, 1); else add(s, geo, maillon, Rc, y, 0, PI / 2, 0, 0, 1, 1.65, 1); });
      tore(g, EMB() ? R - 0.0045 : R - 0.006, 0.003, y, m); // 18/12 : alésage 26,5 mm (à 25 il mordait les bases)
      tour(4, (i, a) => { const s = rad(g, a); add(s, new THREE.BoxGeometry(0.011, 0.0024, 0.003), m, R, y, 0); add(s, new THREE.TorusGeometry(0.0022, 0.0009, 6, 12, PI * 1.3), m, Rc - 0.0018, y + 0.0015, 0, 0, 0, PI * 0.6); }, PI / 22);
      disque(g, y);
      return { g };
    },
    // Galet : des galets de rivière polis, de tailles variées, sertis dans un anneau de mortier — lourds et ronds : ils encaissent (Inertie +) sans couper (Lames −)
    'couronne-galet': (p, y, k) => {
      const g = new THREE.Group(), tons = [0x8a8f96, 0xb8ab94, 0x6d7278, 0xa39e93, 0x7d8a96];
      tore(g, R, 0.0048, y, mat(0xa59c8c, { metalness: 0, roughness: 0.95 }, 'grene'));
      tour(12, (i, a) => { const t = 0.0042 + 0.0018 * ((i * 7) % 3) / 2; add(rad(g, a), new THREE.SphereGeometry(t, 14, 10), mat(tons[i % 5], { metalness: 0.05, roughness: 0.45, clearcoat: 0.5 }, 'roche'), R + 0.0035, y + 0.0012, 0, 0, i * 0.7, 0, 0.75, 0.62, 1.15); });
      tour(12, (i, a) => add(g, new THREE.SphereGeometry(0.0022, 8, 6), mat(tons[(i + 2) % 5], { metalness: 0, roughness: 0.6 }, 'roche'), Math.cos(a) * (R + 0.002), y + 0.0045, Math.sin(a) * (R + 0.002), 0, 0, 0, 1, 0.6, 1), PI / 12);
      disque(g, y);
      return { g };
    },
    // Or : une couronne royale — bandeau fin (Poids −) à 8 fleurons perlés et pierres serties ; haute, elle tangue (Équilibre −) mais porte chance (Chance, Prime)
    'couronne-or': (p, y, k) => {
      const g = new THREE.Group(), or = P(p, { metalness: 1, roughness: 0.18, side: THREE.DoubleSide }, 'grave');
      add(g, cyl(R + 0.002, R + 0.0025, 0.0065, 48, true), or, 0, y + 0.001);
      for (const dy of [-0.0022, 0.0042]) tore(g, R + 0.0023, 0.0009, y + dy, or);
      const fl = new THREE.ConeGeometry(0.0042, 0.0095, 4); fl.translate(0, 0.0047, 0);
      const perle = mat(0xfff8ee, { metalness: 0.1, roughness: 0.15, clearcoat: 1 }), pierres = [0xe0115f, 0x0f52ba, 0x009b77].map(c => mat(c, { metalness: 0.2, roughness: 0.05, emissive: c, emissiveIntensity: 0.25, clearcoat: 1 }));
      tour(8, (i, a) => { const s = rad(g, a);
        add(s, fl, or, R + 0.0022, y + 0.0042, 0, 0, PI / 4, 0, 0.35, 1, 1);
        add(s, new THREE.SphereGeometry(0.0013, 10, 8), perle, R + 0.0022, y + 0.0145, 0);
        add(rad(g, a + TAU / 16), new THREE.SphereGeometry(0.0019, 12, 8), pierres[i % 3], R + 0.0028, y + 0.001, 0, 0, 0, 0, 0.45, 1, 1); });
      disque(g, y);
      return { g };
    },

    // ================================================================ POINTES
    // Friction : patin de feutre large et cousu (Glisse +, il s'use lentement : Endurance +) au bout d'une tige cannelée
    'pointe-friction': (p, k) => {
      const g = new THREE.Group(), feutre = P(p, { metalness: 0, roughness: 1 }, 'grene'), ac = mat(0x9aa3ad, { metalness: 0.9, roughness: 0.3 }, 'tourne');
      add(g, cyl(0.0088, 0.0088, 0.0028, 32), feutre, 0, 0.0014);
      tour(18, (i, a) => add(rad(g, a), new THREE.BoxGeometry(0.0004, 0.0018, 0.0012), mat(0xf3e2b3, { metalness: 0, roughness: 0.8 }), 0.0089, 0.0014, 0));
      add(g, tourne([[0, 0], [0.0078, 0], [0.0072, 0.0018], [0.0042, 0.004], [0, 0.004]]), ac, 0, 0.0028);
      add(g, cyl(0.0036, 0.0036, 0.0085, 10), ac, 0, 0.0108);
      platine(g, p, () => add(g, cyl(0.0085, 0.0062, 0.003, 24), ac, 0, 0.0165));
      return { g, h: 0.018 };
    },
    // Caoutchouc : une balle de caoutchouc tenue par 3 griffes — elle amortit et rebondit un peu (Rebond +), elle accroche (Glisse −)
    'pointe-caoutchouc': (p, k) => {
      const g = new THREE.Group(), cao = P(p, { metalness: 0, roughness: 0.85 }, 'cuir'), ac = mat(0xc9d0d8, { metalness: 1, roughness: 0.25 });
      add(g, new THREE.SphereGeometry(0.0066, 24, 16), cao, 0, 0.0066);
      tore(g, 0.0066, 0.0004, 0.0066, mat(0xc0392b, { metalness: 0, roughness: 0.6 }));
      tour(3, (i, a) => add(g, tube([V(Math.cos(a) * 0.0045, 0.0145, Math.sin(a) * 0.0045), V(Math.cos(a) * 0.0068, 0.0118, Math.sin(a) * 0.0068), V(Math.cos(a) * 0.0071, 0.0072, Math.sin(a) * 0.0071)], 0.0007, 12, 6), ac));
      platine(g, p, () => add(g, cyl(0.009, 0.0055, 0.0045, 24), ac, 0, 0.0158));
      return { g, h: 0.018 };
    },
    // Silex : pointe de flèche taillée à éclats (arêtes vives : Critique +, étincelles : Feu +), liée à un fût de bois par du cuir
    'pointe-silex': (p, k) => {
      const g = new THREE.Group(), roc = P(p, { metalness: 0.15, roughness: 0.5, flatShading: true }, 'roche');
      const geo = new THREE.OctahedronGeometry(0.0055, 1), pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), yv = pos.getY(i), z = pos.getZ(i), j = 1 + 0.18 * Math.sin(x * 2400 + z * 1700 + yv * 900); pos.setXYZ(i, x * 1.15 * j, yv * 1.7, z * 0.32 * j); }
      geo.computeVertexNormals();
      add(g, geo, roc, 0, 0.0094, 0);
      add(g, cyl(0.0034, 0.003, 0.0055, 10), mat(0x8a5a2b, { metalness: 0, roughness: 0.8 }, 'bois'), 0, 0.0155);
      for (let j = 0; j < 3; j++) add(g, new THREE.TorusGeometry(0.0036, 0.0007, 6, 16), mat(0x5a3b22, { metalness: 0, roughness: 0.9 }, 'cuir'), 0, 0.0138 + j * 0.0013, 0, PI / 2 + 0.25 * (j - 1));
      add(g, new THREE.SphereGeometry(0.0009, 8, 6), pulse(mat(0xffb020, { emissive: 0xff7a00, emissiveIntensity: 1.5 }), 1.5, 9), 0, 0.0004, 0); // étincelle au bout
      platine(g, p, null);
      return { g, h: 0.018 };
    },
    // Cristal : grand prisme hexagonal pointé vers le sol et deux cristaux plus petits, sertis dans une griffe d'argent : ils concentrent le rayon (Laser)
    'pointe-cristal': (p, k) => {
      const g = new THREE.Group(), cri = pulse(P(p, { metalness: 0.1, roughness: 0.04, emissive: p.couleur, emissiveIntensity: 0.6, transparent: true, opacity: 0.88, flatShading: true }, 'cristal'), 0.6, 2.2);
      const ag = mat(0xdfe6ee, { metalness: 1, roughness: 0.2 }, 'grave');
      const prisme = (r, l) => { const c = new THREE.Group(); add(c, cyl(r, r, l, 6), cri, 0, l / 2 + r * 1.6); add(c, new THREE.ConeGeometry(r, r * 1.6, 6), cri, 0, r * 0.8, 0, PI); return c; };
      g.add(prisme(0.0034, 0.0085));
      for (const [s, rz] of [[-1, 0.42], [1, -0.38]]) { const c = prisme(0.0019, 0.0055); c.position.set(s * 0.0034, 0.0052, s * 0.001); c.rotation.z = rz; g.add(c); }
      add(g, tourne([[0.0035, 0], [0.0075, 0.0012], [0.0088, 0.004], [0.0035, 0.004]]), ag, 0, 0.0128);
      tour(4, (i, a) => add(g, new THREE.BoxGeometry(0.0009, 0.0055, 0.0012), ag, Math.cos(a) * 0.004, 0.0118, Math.sin(a) * 0.004, 0, -a, 0));
      platine(g, p, () => add(g, cyl(0.0085, 0.006, 0.0022, 24), ag, 0, 0.0169));
      return { g, h: 0.018 };
    },
    // Ressort (pointe) : ressort conique sur un pied en caoutchouc, comme un bâton sauteur : il rebondit (Rebond, Élan) mais oscille (Équilibre −, Précision −)
    'pointe-ressort': (p, k) => {
      const g = new THREE.Group(), m = P(p, { metalness: 1, roughness: 0.2 });
      add(g, tube(helice(5, 0.0032, 0.0052, 0.004, 0.0142, 24), 0.0008, 160, 6), m);
      add(g, new THREE.SphereGeometry(0.003, 16, 10), mat(0x2d3436, { metalness: 0, roughness: 0.85 }, 'cuir'), 0, 0.003, 0, 0, 0, 0, 1, 0.8, 1);
      add(g, cyl(0.0036, 0.0036, 0.0012, 16), mat(0x9aa3ad, { metalness: 0.9, roughness: 0.3 }), 0, 0.0045);
      platine(g, p, () => add(g, cyl(0.0085, 0.006, 0.0035, 24), mat(0x9aa3ad, { metalness: 0.9, roughness: 0.3 }, 'tourne'), 0, 0.0162));
      return { g, h: 0.018 };
    },
    // Bille folle : une bille de loterie à pois, montée LÂCHE dans une cage ouverte, décentrée — elle part au hasard (Chance, Combo)
    'pointe-bille-folle': (p, k) => {
      const g = new THREE.Group(), cage = mat(0xc9d0d8, { metalness: 1, roughness: 0.25 }), bille = P(p, { metalness: 0.3, roughness: 0.25, clearcoat: 1 });
      const b = add(g, new THREE.SphereGeometry(0.0055, 24, 16), bille, 0.0012, 0.0055, 0.0004);
      const pois = [mat(0xd63031, { metalness: 0.1, roughness: 0.3 }), mat(0x0984e3, { metalness: 0.1, roughness: 0.3 }), mat(0x1e272e, { metalness: 0.1, roughness: 0.3 })];
      for (let i = 0; i < 10; i++) { const u = Math.acos(1 - 2 * (i + 0.5) / 10), v = i * 2.4; const d = V(Math.sin(u) * Math.cos(v), Math.cos(u), Math.sin(u) * Math.sin(v));
        const o = add(b, cyl(0.0012, 0.0012, 0.0004, 12), pois[i % 3], d.x * 0.0054, d.y * 0.0054, d.z * 0.0054); o.quaternion.setFromUnitVectors(V(0, 1, 0), d); }
      tour(4, (i, a) => add(g, tube([V(Math.cos(a) * 0.004, 0.0135, Math.sin(a) * 0.004), V(Math.cos(a) * 0.0075, 0.0095, Math.sin(a) * 0.0075), V(Math.cos(a) * 0.0072, 0.004, Math.sin(a) * 0.0072)], 0.00055, 12, 5), cage), PI / 4);
      tore(g, 0.0074, 0.0005, 0.0062, cage);
      platine(g, p, () => add(g, cyl(0.0085, 0.005, 0.005, 24), mat(0xfdcb6e, { metalness: 0.9, roughness: 0.3 }, 'tourne'), 0, 0.0155));
      return { g, h: 0.018 };
    },
    // Crayon : un vrai crayon à papier hexagonal, taillé : la mine fine vise juste (Précision, Critique) mais s'use et freine (Endurance −, Glisse −)
    'pointe-crayon': (p, k) => {
      const g = new THREE.Group(), peint = P(p, { metalness: 0, roughness: 0.45, clearcoat: 0.8 }, 'bois'), bois = mat(0xe8c89a, { metalness: 0, roughness: 0.8 }, 'bois');
      add(g, cyl(0.0056, 0.0056, 0.0075, 6), peint, 0, 0.0122);
      add(g, cyl(0.0056, 0.0013, 0.0058, 6), bois, 0, 0.0055);
      add(g, new THREE.ConeGeometry(0.0013, 0.0026, 12), mat(0x2d2d30, { metalness: 0.7, roughness: 0.35 }), 0, 0.0013, 0, PI);
      add(g, cyl(0.006, 0.006, 0.0025, 20), mat(0xc9d0d8, { metalness: 1, roughness: 0.25 }, 'tourne'), 0, 0.0168);
      for (const dy of [0.0161, 0.0175]) tore(g, 0.006, 0.0003, dy, mat(0x9aa3ad, { metalness: 1, roughness: 0.3 }));
      tour(6, (i, a) => add(g, new THREE.BoxGeometry(0.0003, 0.007, 0.0012), mat(0x3a2a10, { metalness: 0, roughness: 0.6 }), Math.cos(a) * 0.0049, 0.0122, Math.sin(a) * 0.0049, 0, -a, 0), PI / 6); // arêtes
      platine(g, p, null);
      return { g, h: 0.018 };
    },
    // Patin : une lame de patin à glace en acier poli, à semelle courbe (un seul point d'appui : Glisse ++), sous deux montants
    'pointe-patin': (p, k) => {
      const g = new THREE.Group(), m = P(p, { metalness: 0.6, roughness: 0.3 }), lame = mat(0xeef3f7, { metalness: 1, roughness: 0.08 }, 'brosse');
      const f = new THREE.Shape(); f.moveTo(-0.0105, 0.0028); f.quadraticCurveTo(0, -0.0026, 0.0095, 0.0026); f.quadraticCurveTo(0.0125, 0.0045, 0.0108, 0.0068); f.lineTo(-0.0105, 0.0058); f.closePath();
      const geo = new THREE.ExtrudeGeometry(f, { depth: 0.0009, bevelEnabled: false }); geo.translate(0, 0, -0.00045);
      add(g, geo, lame, 0, 0.0001);
      for (const x of [-0.006, 0.006]) add(g, cyl(0.0013, 0.0016, 0.0105, 10), m, x, 0.0105);
      platine(g, p, () => add(g, cyl(0.0085, 0.0075, 0.0035, 24), m, 0, 0.0162));
      add(g, new THREE.BoxGeometry(0.016, 0.0014, 0.0022), m, 0, 0.0062);
      return { g, h: 0.018 };
    },

    // ================================================================ ÂME
    // Épouvantail : un épouvantail de paille (croix de bois, tunique de toile, chapeau) aux yeux rouges : il effraie (Critique) mais fait fuir le nid (Nid −)
    'ame-epouvantail': (p, y, k) => {
      const g = new THREE.Group(), bois = mat(0x7a5a32, { metalness: 0, roughness: 0.85 }, 'bois'), toile = mat(0xb08a52, { metalness: 0, roughness: 0.95 }, 'grene');
      const paille = mat(0xf0c75a, { metalness: 0, roughness: 0.8 }), yeux = pulse(mat(0xff2a2a, { emissive: 0xff0000, emissiveIntensity: 0.6 + 0.3 * k }), 0.6 + 0.3 * k, 5);
      { const md = montage('ame-socle-code', mat(p.couleur, { emissive: p.couleur, emissiveIntensity: 0.6 + 0.3 * k }), y); if (md) g.add(md); else add(g, cyl(0.011, 0.012, 0.004, 32), mat(0x1b1e23, { metalness: 0.2 }), 0, y + 0.002); } // 18/12 : socle de l'Artiste, sinon l'ancienne pastille
      add(g, cyl(0.0008, 0.0008, 0.0135, 6), bois, 0, y + 0.0105);
      add(g, cyl(0.0007, 0.0007, 0.017, 6), bois, 0, y + 0.0125, 0, 0, 0, PI / 2);
      add(g, cyl(0.0022, 0.0045, 0.0068, 8), finition(mat(p.couleur, { metalness: 0, roughness: 0.9 }, 'grene'), p), 0, y + 0.0102);
      for (const s of [-1, 1]) for (let j = 0; j < 3; j++) add(g, new THREE.ConeGeometry(0.0005, 0.003, 4), paille, s * 0.0088, y + 0.0122 + (j - 1) * 0.0008, (j - 1) * 0.0006, 0, 0, s * (PI / 2 + 0.4 * (j - 1)));
      tour(7, (i, a) => add(g, new THREE.ConeGeometry(0.0005, 0.003, 4), paille, Math.cos(a) * 0.004, y + 0.0058, Math.sin(a) * 0.004, Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4 + PI));
      add(g, new THREE.SphereGeometry(0.0033, 14, 10), toile, 0, y + 0.0168);
      for (const s of [-1, 1]) add(g, new THREE.SphereGeometry(0.0007, 8, 6), yeux, s * 0.0012, y + 0.0172, 0.0029);
      add(g, cyl(0.0058, 0.0058, 0.0006, 20), mat(0x3b2a1a, { metalness: 0, roughness: 0.9 }, 'grene'), 0, y + 0.0196);
      add(g, cyl(0.0022, 0.0031, 0.0045, 12), mat(0x3b2a1a, { metalness: 0, roughness: 0.9 }, 'grene'), 0, y + 0.0219, 0, 0.12);
      return { g };
    },
  };

  function sansVernisVerre() { return mat(0xdff3ff, { metalness: 0, roughness: 0.05, transparent: true, opacity: 0.22, clearcoat: 1, side: THREE.DoubleSide }); }
}
